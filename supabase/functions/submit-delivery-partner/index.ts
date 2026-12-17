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
  if (!serviceKey) return json({ error: "Submission service unavailable" }, 503);

  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);
  const { name, phone, address } = parsed.data;
  const { error } = await database.from("delivery_partners").insert({ name, phone, address: address ?? null });
  if (error) return json({ error: "Unable to save delivery partner submission" }, 500);

  return json({ success: true }, 201);
});