import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const bodySchema = z.object({ requestId: z.string().uuid(), otp: z.string().regex(/^\d{6}$/) });
const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...corsHeaders } });
const digest = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))).map((byte) => byte.toString(16).padStart(2, "0")).join("");

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Enter a valid six-digit OTP" }, 400);
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = req.headers.get("Authorization");
  if (!url || !anonKey || !serviceKey) return json({ error: "Verification service unavailable" }, 503);
  if (!authorization) return json({ error: "Authentication required" }, 401);
  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user) return json({ error: "Authentication required" }, 401);
  const database = createClient(url, serviceKey);
  const { data: courier, error } = await database.from("courier_requests")
    .select("sender_user_id, status, otp_hash, otp_expires_at, otp_attempt_count")
    .eq("id", parsed.data.requestId)
    .maybeSingle();
  if (error) return json({ error: "Verification service unavailable" }, 503);
  if (!courier || courier.sender_user_id !== user.id) return json({ error: "This verification is not available for your account" }, 403);
  if (courier.status !== "out_for_delivery" || !courier.otp_hash || !courier.otp_expires_at) return json({ error: "No active OTP verification is available" }, 409);
  if (courier.otp_attempt_count >= 5) return json({ error: "Too many attempts. Request a new OTP from the delivery team." }, 429);
  if (new Date(courier.otp_expires_at).getTime() <= Date.now()) return json({ error: "This OTP has expired. Request a new OTP from the delivery team." }, 410);
  const hash = await digest(parsed.data.otp);
  if (hash !== courier.otp_hash) {
    await database.from("courier_requests").update({ otp_attempt_count: courier.otp_attempt_count + 1, updated_at: new Date().toISOString() }).eq("id", parsed.data.requestId);
    return json({ error: "Incorrect OTP" }, 400);
  }
  const { error: updateError } = await database.from("courier_requests").update({
    status: "delivered", otp_hash: null, otp_expires_at: null, otp_attempt_count: 0, updated_at: new Date().toISOString(),
  }).eq("id", parsed.data.requestId).eq("status", "out_for_delivery");
  if (updateError) return json({ error: "Unable to confirm this delivery" }, 500);
  return json({ success: true }, 200);
});
