import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const bodySchema = z.object({
  requestId: z.string().uuid(),
  status: z.enum(["requested", "accepted", "picked_up", "out_for_delivery", "delivered"]),
});

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization) return json({ error: "Authentication required" }, 401);
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid courier update" }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Update service unavailable" }, 503);

  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user) return json({ error: "Authentication required" }, 401);
  const { data: role } = await caller.from("user_roles").select("id").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  if (!role) return json({ error: "Administrator access required" }, 403);

  if (parsed.data.status === "out_for_delivery") {
    return json({ error: "OTP delivery is not configured yet" }, 503);
  }
  if (parsed.data.status === "delivered") {
    return json({ error: "A sender must confirm delivery with the secure OTP" }, 409);
  }
  const database = createClient(url, serviceKey);
  const { error } = await database.from("courier_requests").update({
    status: parsed.data.status,
    updated_at: new Date().toISOString(),
  }).eq("id", parsed.data.requestId);
  if (error) return json({ error: "Unable to update courier request" }, 500);

  return json({ success: true }, 200);
});