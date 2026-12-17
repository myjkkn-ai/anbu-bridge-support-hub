import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";
import { escapeHtml } from "../_shared/escape-html.ts";

const submissionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  address: z.string().trim().min(5).max(500),
  age: z.coerce.number().int().min(15).max(100),
  role: z.enum(["teaching", "cooking", "care", "counseling"]),
  message: z.string().trim().max(1500).optional(),
});

const roleLabels: Record<z.infer<typeof submissionSchema>["role"], string> = {
  teaching: "Teaching",
  cooking: "Cooking support",
  care: "Care support",
  counseling: "Counseling",
};

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid volunteer submission" }, 400);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const adminEmail = Deno.env.get("ADMIN_EMAIL");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!serviceKey || !adminEmail || !resendApiKey) return json({ error: "Submission service unavailable" }, 503);

  const { name, phone, address, age, role, message } = parsed.data;
  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);
  const { error: insertError } = await database.from("volunteer_registrations").insert({
    name, phone, address, age, role, message: message ?? null,
  });
  if (insertError) return json({ error: "Unable to save volunteer submission" }, 500);

  const emailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
    body: JSON.stringify({
      from: "Helping Hearts <onboarding@resend.dev>",
      to: [adminEmail],
      subject: "New volunteer registration",
      html: `<h1>New volunteer registration</h1><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Phone:</strong> ${escapeHtml(phone)}</p><p><strong>Address:</strong> ${escapeHtml(address)}</p><p><strong>Age:</strong> ${age}</p><p><strong>Role:</strong> ${roleLabels[role]}</p>${message ? `<p><strong>Message:</strong><br>${escapeHtml(message)}</p>` : ""}`,
    }),
  });
  if (!emailResponse.ok) return json({ error: "Submission saved; notification unavailable" }, 202);

  return json({ success: true }, 201);
});