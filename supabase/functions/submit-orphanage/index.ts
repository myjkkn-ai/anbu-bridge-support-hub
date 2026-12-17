import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const phoneSchema = z.string().trim().regex(/^[0-9+() -]{6,30}$/);
const submissionSchema = z.object({
  name: z.string().trim().min(1).max(150),
  address: z.string().trim().min(5).max(500),
  phone: phoneSchema,
  email: z.string().trim().email().max(255).optional(),
  description: z.string().trim().max(2000).optional(),
  contactPerson: z.string().trim().min(1).max(100),
});
const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid orphanage registration" }, 400);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!serviceKey || !url || !anonKey) return json({ error: "Submission service unavailable" }, 503);

  const authorization = req.headers.get("Authorization");
  let userId: string | null = null;
  if (authorization) {
    const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user } } = await caller.auth.getUser();
    userId = user?.id ?? null;
  }

  const { name, address, phone, email, description, contactPerson } = parsed.data;
  const database = createClient(url, serviceKey);
  const { error } = await database.from("orphanages").insert({
    name, address, phone, email: email ?? null, description: description ?? null,
    contact_person: contactPerson, user_id: userId,
  });
  if (error) return json({ error: "Unable to save orphanage registration" }, 500);

  return json({ success: true }, 201);
});