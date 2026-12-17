import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const bodySchema = z.object({ page: z.string().trim().min(1).max(200) });
const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid visit" }, 400);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey) return json({ error: "Visit service unavailable" }, 503);
  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);

  const { error: insertError } = await database.from("site_visits").insert({ page: parsed.data.page });
  if (insertError) return json({ error: "Unable to record visit" }, 500);

  const { count, error: countError } = await database.from("site_visits").select("id", { count: "exact", head: true });
  if (countError) return json({ error: "Unable to count visits" }, 500);

  return json({ count: count ?? 0 }, 201);
});