import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const phoneSchema = z.string().trim().regex(/^[0-9+() -]{6,30}$/);
const submissionSchema = z.object({
  senderName: z.string().trim().min(1).max(100),
  senderPhone: phoneSchema,
  pickupAddress: z.string().trim().min(5).max(500),
  itemType: z.enum([
    "food", "clothes", "books", "toys", "stationery", "school_supplies",
    "hygiene_kits", "bedding", "household_items", "medicines", "other",
  ]),
  quantity: z.coerce.number().int().min(1).max(10000),
  deliveryAddress: z.string().trim().min(5).max(500),
  receiverName: z.string().trim().min(1).max(100).optional(),
  receiverPhone: phoneSchema.optional(),
  notes: z.string().trim().max(1500).optional(),
});

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid courier request" }, 400);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!serviceKey || !url || !anonKey) return json({ error: "Submission service unavailable" }, 503);

  const authorization = req.headers.get("Authorization");
  if (!authorization) return json({ error: "Please sign in before submitting a courier request" }, 401);
  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user) return json({ error: "Please sign in before submitting a courier request" }, 401);

  const { senderName, senderPhone, pickupAddress, itemType, quantity, deliveryAddress, receiverName, receiverPhone, notes } = parsed.data;
  const database = createClient(url, serviceKey);
  const { data: request, error } = await database.from("courier_requests").insert({
    sender_name: senderName,
    sender_phone: senderPhone,
    pickup_address: pickupAddress,
    item_type: itemType,
    quantity,
    delivery_address: deliveryAddress,
    receiver_name: receiverName ?? null,
    receiver_phone: receiverPhone ?? null,
    notes: notes ?? null,
    sender_user_id: user.id,
  }).select("id").single();
  if (error) return json({ error: "Unable to save courier request" }, 500);

  return json({ success: true, requestId: request.id }, 201);
});