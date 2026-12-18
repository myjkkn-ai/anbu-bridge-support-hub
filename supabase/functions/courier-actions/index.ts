import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const bodySchema = z.object({
  action: z.enum(["list_available", "list_assigned", "list_sender_requests", "list_sender_verification", "accept", "update_status"]),
  requestId: z.string().uuid().optional(),
  status: z.enum(["picked_up", "out_for_delivery"]).optional(),
});

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

const requireUser = async (req: Request) => {
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = req.headers.get("Authorization");
  if (!url || !anonKey || !serviceKey) throw new Error("SERVICE_UNAVAILABLE");
  if (!authorization) throw new Error("AUTH_REQUIRED");
  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user) throw new Error("AUTH_REQUIRED");
  return { user, database: createClient(url, serviceKey) };
};

const getPartner = async (database: ReturnType<typeof createClient>, userId: string) => {
  const { data } = await database.from("delivery_partners")
    .select("id, approval_status, is_available")
    .eq("user_id", userId)
    .maybeSingle();
  return data;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid delivery action" }, 400);

  try {
    const { user, database } = await requireUser(req);
    const partner = await getPartner(database, user.id);
    const { action, requestId, status } = parsed.data;

    if (action === "list_sender_requests" || action === "list_sender_verification") {
      let query = database.from("courier_requests")
        .select("id, item_type, quantity, delivery_address, status, updated_at")
        .eq("sender_user_id", user.id)
        .order("updated_at", { ascending: false });
      if (action === "list_sender_verification") query = query.eq("status", "out_for_delivery");
      const { data, error } = await query;
      if (error) throw error;
      return json({ requests: data ?? [] }, 200);
    }

    if (!partner || partner.approval_status !== "approved" || !partner.is_available) {
      return json({ error: "Delivery partner approval is required" }, 403);
    }

    if (action === "list_available") {
      const { data, error } = await database.from("courier_requests")
        .select("id, item_type, quantity, pickup_address, delivery_address, notes, status, created_at")
        .eq("status", "requested")
        .is("delivery_partner_id", null)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return json({ requests: data ?? [] }, 200);
    }

    if (action === "list_assigned") {
      const { data, error } = await database.from("courier_requests")
        .select("id, item_type, quantity, pickup_address, delivery_address, receiver_name, status, notes, updated_at")
        .eq("delivery_partner_id", partner.id)
        .in("status", ["accepted", "picked_up", "out_for_delivery"])
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return json({ requests: data ?? [] }, 200);
    }

    if (!requestId) return json({ error: "A courier request is required" }, 400);

    if (action === "accept") {
      const { data, error } = await database.from("courier_requests")
        .update({ delivery_partner_id: partner.id, status: "accepted", updated_at: new Date().toISOString() })
        .eq("id", requestId)
        .eq("status", "requested")
        .is("delivery_partner_id", null)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: "This request was already accepted or is no longer available" }, 409);
      return json({ success: true }, 200);
    }

    if (action === "update_status") {
      if (!status) return json({ error: "A delivery status is required" }, 400);
      const { data: request, error: requestError } = await database.from("courier_requests")
        .select("status, sender_phone, receiver_phone")
        .eq("id", requestId)
        .eq("delivery_partner_id", partner.id)
        .maybeSingle();
      if (requestError) throw requestError;
      if (!request) return json({ error: "This delivery is not assigned to you" }, 403);
      if (status === "picked_up" && request.status !== "accepted") return json({ error: "Only accepted deliveries can be marked picked up" }, 409);
      if (status === "out_for_delivery") {
        if (request.status !== "picked_up") return json({ error: "Only picked-up deliveries can be marked out for delivery" }, 409);
        if (!request.receiver_phone) return json({ error: "A receiver phone number is required before sending OTP verification" }, 400);
        return json({ success: false, blockMessage: "OTP delivery is not configured yet" }, 200);
      }
      const { error } = await database.from("courier_requests")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", requestId)
        .eq("delivery_partner_id", partner.id);
      if (error) throw error;
      return json({ success: true }, 200);
    }

    return json({ error: "Unsupported delivery action" }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to process delivery action";
    const status = message === "AUTH_REQUIRED" ? 401 : message === "SERVICE_UNAVAILABLE" ? 503 : 500;
    return json({ error: status === 500 ? "Unable to process delivery action" : message }, status);
  }
});
