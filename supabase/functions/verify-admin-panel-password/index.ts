import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const requestSchema = z.object({
  password: z.string().min(1).max(256),
});

const response = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

const constantTimeEqual = (first: string, second: string) => {
  if (first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index += 1) difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  return difference === 0;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);

  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return response({ error: "Invalid password submission" }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const panelPassword = Deno.env.get("ADMIN_PANEL_PASSWORD");
  const authorization = req.headers.get("Authorization");
  if (!url || !anonKey || !serviceKey || !panelPassword) return response({ error: "Service unavailable" }, 503);
  if (!authorization) return response({ error: "Sign in required" }, 401);

  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user?.email_confirmed_at) return response({ error: "Sign in required" }, 401);

  const { data: role, error: roleError } = await caller
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (roleError || !role) return response({ error: "Administrator access required" }, 403);

  if (!constantTimeEqual(parsed.data.password, panelPassword)) {
    return response({ error: "Incorrect administrator password" }, 401);
  }

  const database = createClient(url, serviceKey);
  await database.from("admin_activity_logs").insert({
    admin_user_id: user.id,
    action: "admin_logged_in",
    target_type: "administrator",
    target_id: user.id,
  });

  return response({ verified: true }, 200);
});
