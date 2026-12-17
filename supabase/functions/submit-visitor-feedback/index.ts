import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { notifyOwner } from "npm:@lovable.dev/email-js@0.12.0";
import { z } from "npm:zod@3.24.2";

const feedbackSchema = z.object({
  name: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().max(255).optional().default("").refine(
    (value) => value.length === 0 || z.string().email().safeParse(value).success,
    "Invalid email address",
  ),
  rating: z.number().int().min(1).max(5),
  feedback: z.string().trim().min(10).max(1500),
  website: z.string().max(0).optional().default(""),
});

const jsonResponse = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  const parsed = feedbackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonResponse({ error: "Invalid feedback submission" }, 400);

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) return jsonResponse({ error: "Feedback service is unavailable" }, 503);

  const { name, email, rating, feedback, website } = parsed.data;
  const database = createClient(Deno.env.get("SUPABASE_URL")!, serviceRoleKey);
  const { data, error } = await database
    .from("visitor_feedback")
    .insert({ name: name || null, email: email || null, rating, feedback })
    .select("id")
    .single();

  if (error || !data) return jsonResponse({ error: "Unable to save feedback" }, 500);

  if (!website) {
    const notification = await notifyOwner(
      {
        subject: "New visitor feedback",
        text: `Rating: ${rating}/5\nName: ${name || "Anonymous visitor"}\nEmail: ${email || "Not provided"}\n\nFeedback:\n${feedback}`,
        ...(email ? { replyTo: email } : {}),
      },
      { apiKey: Deno.env.get("LOVABLE_API_KEY"), idempotencyKey: `visitor-feedback-${data.id}` },
    );
    console.log("owner notification", JSON.stringify(notification));
  }

  return jsonResponse({ success: true }, 201);
});