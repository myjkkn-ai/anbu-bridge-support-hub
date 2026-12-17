import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface VolunteerNotificationRequest {
  name: string;
  phone: string;
  address?: string;
  age?: string;
  role: string;
  message?: string;
}

const getRoleName = (role: string): string => {
  const roles: Record<string, string> = {
    teaching: "கல்வி கற்பித்தல் (Teaching)",
    cooking: "சமையல் உதவி (Cooking)",
    care: "பராமரிப்பு (Care)",
    counseling: "ஆலோசனை (Counseling)",
  };
  return roles[role] || role;
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, phone, address, age, role, message } = await req.json() as VolunteerNotificationRequest;
    const adminEmail = Deno.env.get("ADMIN_EMAIL");
    if (!adminEmail) throw new Error("ADMIN_EMAIL not configured");

    console.log("Processing volunteer notification for:", name);

    // Send email to admin
    const adminEmailResponse = await resend.emails.send({
      from: "Helping Hearts <onboarding@resend.dev>",
      to: [adminEmail],
      subject: `புதிய தன்னார்வலர் பதிவு - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #e65100; border-bottom: 2px solid #f57c00; padding-bottom: 10px;">
            புதிய தன்னார்வலர் பதிவு
          </h1>
          
          <div style="background-color: #fff3e0; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <h2 style="color: #333; margin-top: 0;">தன்னார்வலர் விவரங்கள்</h2>
            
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
              ${address ? `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80; font-weight: bold; color: #666;">முகவரி:</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80;">${address}</td>
              </tr>
              ` : ''}
              ${age ? `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80; font-weight: bold; color: #666;">வயது:</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80;">${age}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80; font-weight: bold; color: #666;">விருப்பமான பங்கு:</td>
                <td style="padding: 10px; border-bottom: 1px solid #ffcc80;">${getRoleName(role)}</td>
              </tr>
              ${message ? `
              <tr>
                <td style="padding: 10px; font-weight: bold; color: #666;">செய்தி:</td>
                <td style="padding: 10px;">${message}</td>
              </tr>
              ` : ''}
            </table>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            இந்த தன்னார்வலரை தொடர்புகொள்ள மறக்காதீர்கள்.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #999; font-size: 12px;">
            <p>Helping Hearts Children's Home</p>
            <p>Komarapalayam, Namakkal</p>
          </div>
        </div>
      `,
    });

    console.log("Admin email sent:", adminEmailResponse);

    const volunteerEmailResponse = null;

    return new Response(
      JSON.stringify({
        success: true,
        adminEmail: adminEmailResponse,
        volunteerEmail: volunteerEmailResponse,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    console.error("Error in send-volunteer-notification:", error);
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
