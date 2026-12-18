import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const submissionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  address: z.string().trim().min(5).max(500).optional(),
});

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid delivery partner submission" }, 400);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const authorization = req.headers.get("Authorization");
  if (!serviceKey || !url || !anonKey) return json({ error: "Submission service unavailable" }, 503);
  if (!authorization) return json({ error: "Please sign in before registering as a delivery partner" }, 401);
  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user) return json({ error: "Please sign in before registering as a delivery partner" }, 401);

  const database = createClient(url, serviceKey);
  const { name, phone, address } = parsed.data;
  const { data: existing, error: lookupError } = await database.from("delivery_partners").select("id, approval_status").eq("user_id", user.id).maybeSingle();
  if (lookupError) return json({ error: "Unable to register delivery partner" }, 500);
  const { error } = existing
    ? await database.from("delivery_partners").update({ name, phone, address: address ?? null }).eq("id", existing.id)
    : await database.from("delivery_partners").insert({ name, phone, address: address ?? null, user_id: user.id });
  if (error) return json({ error: "Unable to save delivery partner submission" }, 500);

  return json({ success: true, approvalStatus: existing?.approval_status ?? "pending" }, 201);
});