import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const requestSchema = z.object({}).strict();

const response = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);

  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return response({ error: "Invalid request" }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = req.headers.get("Authorization");
  if (!url || !anonKey || !serviceKey) return response({ error: "Service unavailable" }, 503);
  if (!authorization) return response({ error: "Sign in required" }, 401);

  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user?.email_confirmed_at || !user.email) return response({ error: "Verified sign-in required" }, 401);

  const database = createClient(url, serviceKey);
  const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
  const { data: recentActivity, error: recentActivityError } = await database
    .from("login_activity")
    .select("id")
    .eq("user_id", user.id)
    .gte("signed_in_at", oneMinuteAgo)
    .limit(1)
    .maybeSingle();
  if (recentActivityError) return response({ error: "Unable to record sign-in" }, 500);
  if (recentActivity) return response({ recorded: false }, 200);

  const metadata = user.user_metadata ?? {};
  const fullName = typeof metadata.full_name === "string" ? metadata.full_name.trim().slice(0, 100) : null;
  const provider = typeof user.app_metadata?.provider === "string" ? user.app_metadata.provider.slice(0, 40) : "email";
  const { error: insertError } = await database.from("login_activity").insert({
    user_id: user.id,
    email: user.email.slice(0, 255),
    full_name: fullName || null,
    provider,
  });
  if (insertError) return response({ error: "Unable to record sign-in" }, 500);

  return response({ recorded: true }, 201);
});
