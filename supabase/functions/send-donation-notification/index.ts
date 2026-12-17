import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";
import { escapeHtml } from "./html.ts";

const donationNotificationSchema = z.object({
  donorName: z.string().trim().min(2).max(100),
  donorPhone: z.string().trim().min(1).max(30),
  amount: z.string().trim().max(20).optional().default(""),
  donationType: z.string().trim().min(1).max(100),
  message: z.string().trim().max(500).optional().default(""),
});

const jsonResponse = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return jsonResponse({ error: "Authentication required" }, 401);

    const parsed = donationNotificationSchema.safeParse(await req.json());
    if (!parsed.success) return jsonResponse({ error: "Invalid donation notification" }, 400);

    const database = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authorization } } },
    );
    const { data: { user }, error: userError } = await database.auth.getUser();
    if (userError || !user?.email) return jsonResponse({ error: "Authentication required" }, 401);
    if (!user.email_confirmed_at) return jsonResponse({ error: "Verified email required" }, 403);

    const adminEmail = Deno.env.get("ADMIN_EMAIL");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!adminEmail || !resendApiKey) throw new Error("Notification service is unavailable");

    const { donorName, donorPhone, amount, donationType, message } = parsed.data;
    const safeName = escapeHtml(donorName);
    const safePhone = escapeHtml(donorPhone);
    const safeAmount = escapeHtml(amount || "N/A");
    const safeDonationType = escapeHtml(donationType);
    const safeMessage = message ? escapeHtml(message) : "";

    const adminEmailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
      body: JSON.stringify({
        from: "Helping Hearts <onboarding@resend.dev>",
        to: [adminEmail],
        subject: "புதிய நன்கொடை பதிவு",
        html: `<h1>புதிய நன்கொடை பதிவு</h1><ul><li><strong>பெயர்:</strong> ${safeName}</li><li><strong>தொலைபேசி:</strong> ${safePhone}</li><li><strong>தொகை:</strong> ₹${safeAmount}</li><li><strong>நன்கொடை வகை:</strong> ${safeDonationType}</li>${safeMessage ? `<li><strong>செய்தி:</strong> ${safeMessage}</li>` : ""}</ul><p>இது ஒரு பதிவு மட்டுமே. பணம் கிடைத்ததா என்பதை தனியாகச் சரிபார்க்கவும்.</p>`,
      }),
    });
    if (!adminEmailRes.ok) throw new Error("Unable to send admin notification");

    const donorEmailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
      body: JSON.stringify({
        from: "Helping Hearts <onboarding@resend.dev>",
        to: [user.email],
        subject: "நன்றி! உங்கள் நன்கொடை பதிவு பெறப்பட்டது",
        html: `<h1>அன்புள்ள ${safeName},</h1><p>உங்கள் நன்கொடை பதிவு பெறப்பட்டது.</p><ul><li><strong>தொகை:</strong> ₹${safeAmount}</li><li><strong>நன்கொடை வகை:</strong> ${safeDonationType}</li></ul><p>பணம் கிடைத்ததாக இது உறுதிப்படுத்தாது. நிர்வாகம் அல்லது உங்கள் UPI செயலியில் தனியாகச் சரிபார்க்கவும்.</p><p>அன்புடன்,<br>Helping Hearts குழு</p>`,
      }),
    });
    if (!donorEmailRes.ok) throw new Error("Unable to send donor notification");

    return jsonResponse({ success: true }, 200);
  } catch {
    return jsonResponse({ error: "Unable to send donation notification" }, 500);
  }
};

serve(handler);
