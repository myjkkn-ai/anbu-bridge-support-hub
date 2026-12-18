import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const serviceKeys = ["education", "healthcare", "food", "shelter", "protection", "mental-health"] as const;
const applicationServiceKeys = ["teaching", "cooking", "care", "counseling"] as const;

const serviceHelpSchema = z.object({
  serviceKey: z.enum(serviceKeys),
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  email: z.string().trim().email().max(255).optional(),
  message: z.string().trim().min(1).max(1400),
  website: z.string().max(0).optional(),
});

const applicationBase = {
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  location: z.string().trim().min(3).max(500),
  message: z.string().trim().max(1400).optional(),
  website: z.string().max(0).optional(),
  applicationKind: z.literal("assistance"),
};

const assistanceApplicationSchema = z.discriminatedUnion("serviceKey", [
  z.object({ ...applicationBase, serviceKey: z.literal("teaching"), studentName: z.string().trim().min(1).max(100), guardianName: z.string().trim().min(1).max(100), studentAge: z.coerce.number().int().min(3).max(25), classStandard: z.string().trim().min(1).max(100), subjectRequired: z.string().trim().min(1).max(200), supportType: z.string().trim().min(1).max(200) }),
  z.object({ ...applicationBase, serviceKey: z.literal("cooking"), familyMembers: z.coerce.number().int().min(1).max(50), foodAssistanceType: z.string().trim().min(1).max(200), foodRequirements: z.string().trim().min(1).max(1000) }),
  z.object({ ...applicationBase, serviceKey: z.literal("care"), personRequiringCare: z.string().trim().min(1).max(100), age: z.coerce.number().int().min(0).max(120), careType: z.string().trim().min(1).max(200), preferredTime: z.string().trim().min(1).max(100) }),
  z.object({ ...applicationBase, serviceKey: z.literal("counseling"), age: z.coerce.number().int().min(0).max(120), counselingType: z.string().trim().min(1).max(200), preferredContactMethod: z.string().trim().min(1).max(100) }),
]);

const serviceLabels: Record<(typeof serviceKeys)[number], string> = {
  education: "Educational Support",
  healthcare: "Healthcare Support",
  food: "Food Distribution",
  shelter: "Shelter Support",
  protection: "Protection and Safety",
  "mental-health": "Mental Health Support",
};

const applicationLabels: Record<(typeof applicationServiceKeys)[number], string> = {
  teaching: "Educational support",
  cooking: "Meal assistance",
  care: "Care assistance",
  counseling: "Counseling",
};

const json = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const body = await req.json().catch(() => null);
  const serviceHelp = serviceHelpSchema.safeParse(body);
  const assistanceApplication = serviceHelp.success ? null : assistanceApplicationSchema.safeParse(body);
  if (!serviceHelp.success && !assistanceApplication?.success) {
    const fieldErrors = assistanceApplication?.error.flatten().fieldErrors ?? serviceHelp.error.flatten().fieldErrors;
    console.error("Invalid service help request", fieldErrors);
    return json({ error: "Invalid service help request" }, 400);
  }

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const adminEmail = Deno.env.get("ADMIN_EMAIL");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!serviceRoleKey || !adminEmail || !resendApiKey) return json({ error: "Submission service unavailable" }, 503);

  const application = assistanceApplication?.success ? assistanceApplication.data : null;
  const serviceRequest = serviceHelp.success ? serviceHelp.data : null;
  const serviceKey = application?.serviceKey ?? serviceRequest!.serviceKey;
  const name = application?.name ?? serviceRequest!.name;
  const phone = application?.phone ?? serviceRequest!.phone;
  const email = serviceRequest?.email;
  const website = application?.website ?? serviceRequest?.website;
  const applicationDetails = application ? (() => {
    const { website: _website, ...details } = application;
    return details;
  })() : null;
  const message = application
    ? Object.entries(applicationDetails).filter(([key]) => !["serviceKey", "name", "phone", "message", "applicationKind"].includes(key)).map(([key, value]) => `${key}: ${value}`).concat(application.message ? [`Additional message: ${application.message}`] : []).join("\n")
    : serviceRequest!.message;
  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceRoleKey);
  const { data: savedRequest, error: insertError } = await database
    .from("contact_messages")
    .insert({ name, phone, email: email ?? null, message: message ?? "", service_key: serviceKey, application_details: applicationDetails })
    .select("id")
    .single();

  if (insertError || !savedRequest) return json({ error: "Unable to save service help request" }, 500);

  if (website) return json({ success: true }, 201);

  const label = application
    ? applicationLabels[serviceKey as (typeof applicationServiceKeys)[number]]
    : serviceLabels[serviceKey as (typeof serviceKeys)[number]];
  const emailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
    body: JSON.stringify({
      from: "Helping Hearts <onboarding@resend.dev>",
      to: [adminEmail],
      subject: application ? `New help application: ${label}` : `New service help request: ${label}`,
      text: `${application ? "Help application" : "Service help request"}: ${label}\nName: ${name}\nPhone: ${phone}${application ? `\nLocation: ${application.location}` : `\nEmail: ${email ?? "Not provided"}`}\n\nDetails:\n${message}`,
      ...(email ? { reply_to: email } : {}),
    }),
  }).catch(() => null);

  const notificationSent = emailResponse?.ok ?? false;
  console.log("help application email", JSON.stringify({
    sent: notificationSent,
    status: emailResponse?.status ?? null,
    requestId: savedRequest.id,
  }));
  return json({ success: true, notificationSent }, 201);
});