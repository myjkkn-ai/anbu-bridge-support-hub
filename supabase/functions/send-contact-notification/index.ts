import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContactNotificationRequest {
  name: string;
  phone: string;
  email?: string;
  message: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, phone, email, message } = await req.json() as Omit<ContactNotificationRequest, 'adminEmail'>;
    const adminEmail = Deno.env.get("ADMIN_EMAIL");
    if (!adminEmail) throw new Error("ADMIN_EMAIL not configured");

    console.log("Processing contact notification from:", name);

    // Send email to admin
    const adminEmailResponse = await resend.emails.send({
      from: "Helping Hearts <onboarding@resend.dev>",
      to: [adminEmail],
      subject: `புதிய தொடர்பு செய்தி - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #e65100; border-bottom: 2px solid #f57c00; padding-bottom: 10px;">
            புதிய தொடர்பு செய்தி
          </h1>
          
          <div style="background-color: #fff3e0; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <h2 style="color: #333; margin-top: 0;">அனுப்புநர் விவரங்கள்</h2>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80; font-weight: bold; color: #666;">பெயர்:</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80; font-weight: bold; color: #666;">தொலைபேசி:</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80;">
                  <a href="tel:${phone}" style="color: #e65100;">${phone}</a>
                </td>
              </tr>
              ${email ? `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80; font-weight: bold; color: #666;">மின்னஞ்சல்:</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80;">
                  <a href="mailto:${email}" style="color: #e65100;">${email}</a>
                </td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 10px; font-weight: bold; color: #666; vertical-align: top;">செய்தி:</td>
                <td style="padding: 10px;">${message}</td>
              </tr>
            </table>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            இந்த நபரை விரைவில் தொடர்புகொள்ளவும்.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #999; font-size: 12px;">
            <p>Helping Hearts Children's Home</p>
            <p>Komarapalayam, Namakkal</p>
          </div>
        </div>
      `,
    });

    console.log("Admin email sent:", adminEmailResponse);

    return new Response(
      JSON.stringify({
        success: true,
        adminEmail: adminEmailResponse,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    console.error("Error in send-contact-notification:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
