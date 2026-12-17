import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";
import { escapeHtml } from "../_shared/escape-html.ts";

const submissionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  email: z.string().trim().email().max(255).optional(),
  message: z.string().trim().min(1).max(1500),
});

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid contact submission" }, 400);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const adminEmail = Deno.env.get("ADMIN_EMAIL");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!serviceKey || !adminEmail || !resendApiKey) return json({ error: "Submission service unavailable" }, 503);

  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);
  const { name, phone, email, message } = parsed.data;
  const { error: insertError } = await database.from("contact_messages").insert({ name, phone, email: email ?? null, message });
  if (insertError) return json({ error: "Unable to save contact submission" }, 500);

  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeEmail = email ? escapeHtml(email) : "Not provided";
  const safeMessage = escapeHtml(message);
  const emailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
    body: JSON.stringify({
      from: "Helping Hearts <onboarding@resend.dev>",
      to: [adminEmail],
      subject: "New contact submission",
      html: `<h1>New contact submission</h1><p><strong>Name:</strong> ${safeName}</p><p><strong>Phone:</strong> ${safePhone}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Message:</strong><br>${safeMessage}</p>`,
    }),
  });
  if (!emailResponse.ok) return json({ error: "Submission saved; notification unavailable" }, 202);

  return json({ success: true }, 201);
});