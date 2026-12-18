import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { notifyOwner } from "npm:@lovable.dev/email-js@0.12.0";
import { z } from "npm:zod@3.24.2";

const serviceKeys = ["education", "healthcare", "food", "shelter", "protection", "mental-health"] as const;

const submissionSchema = z.object({
  serviceKey: z.enum(serviceKeys),
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  email: z.string().trim().email().max(255).optional(),
  message: z.string().trim().min(1).max(1400),
  website: z.string().max(0).optional(),
});

const serviceLabels: Record<(typeof serviceKeys)[number], string> = {
  education: "Educational Support",
  healthcare: "Healthcare Support",
  food: "Food Distribution",
  shelter: "Shelter Support",
  protection: "Protection and Safety",
  "mental-health": "Mental Health Support",
};

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid service help request" }, 400);

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!serviceRoleKey || !lovableApiKey) return json({ error: "Submission service unavailable" }, 503);

  const { serviceKey, name, phone, email, message, website } = parsed.data;
  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceRoleKey);
  const { data: savedRequest, error: insertError } = await database
    .from("contact_messages")
    .insert({ name, phone, email: email ?? null, message, service_key: serviceKey })
    .select("id")
    .single();

  if (insertError || !savedRequest) return json({ error: "Unable to save service help request" }, 500);

  if (website) return json({ success: true }, 201);

  const notification = await notifyOwner(
    {
      subject: `New service help request: ${serviceLabels[serviceKey]}`,
      text: `Service: ${serviceLabels[serviceKey]}\nName: ${name}\nPhone: ${phone}\nEmail: ${email ?? "Not provided"}\n\nRequest:\n${message}`,
      ...(email ? { replyTo: email } : {}),
    },
    { apiKey: lovableApiKey, idempotencyKey: `service-help-${savedRequest.id}` },
  );

  console.log("owner notification", JSON.stringify(notification));
  return json({ success: true, notificationSent: notification.sent }, 201);
});