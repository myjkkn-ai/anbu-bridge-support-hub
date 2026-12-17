import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";
import { GatewayError, streamChatCompletion } from "npm:@lovable.dev/ai-gateway@0.3.6";
import type {} from "../_shared/ai-gateway/models.d.ts";

const bodySchema = z.object({
  threadId: z.string().uuid(),
});

const systemPrompt = `You are Anbu Illam's helpful Tamil-first assistant. Answer questions about this charity-support app: donations, the verified UPI payment flow, volunteering, urgent needs, courier requests, and contact support. Keep answers short, warm, and practical. Reply in Tamil unless the visitor writes in another language. Never claim that a UPI payment was received or settled: the app can only record that a payment was started, and the donor must confirm payment in their UPI app. Do not request sensitive personal details in chat. If a visitor asks something outside the app, politely guide them back to Anbu Illam support.`;

const safeErrorMessage = (error: unknown) => {
  if (error instanceof GatewayError) {
    if (error.code === "payment_required") return "AI சேவைக்கான பயன்பாட்டு வரம்பு முடிந்துவிட்டது. பின்னர் மீண்டும் முயற்சிக்கவும்.";
    if (error.code === "permission_denied") return "AI சேவை தற்போது கிடைக்கவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும்.";
  }
  return "AI பதிலைத் தயாரிக்க முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.";
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const authorization = req.headers.get("Authorization");
  if (!authorization) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return new Response(JSON.stringify({ error: parsed.error.flatten().fieldErrors }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const database = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authorization } } }
  );
  const { data: { user }, error: userError } = await database.auth.getUser();
  if (userError || !user) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey) return new Response(JSON.stringify({ error: "AI service unavailable" }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const { data: thread } = await database
    .from("ai_chat_threads")
    .select("id")
    .eq("id", parsed.data.threadId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!thread) return new Response(JSON.stringify({ error: "Conversation not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const { data: history, error: historyError } = await database
    .from("ai_chat_messages")
    .select("role, content")
    .eq("thread_id", thread.id)
    .order("created_at", { ascending: true });
  if (historyError || !history?.some((message) => message.role === "user")) {
    return new Response(JSON.stringify({ error: "No message to answer" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  try {
    const gatewayStream = await streamChatCompletion({
      model: "openai/gpt-6.1-sol",
      messages: [
        { role: "system", content: systemPrompt },
        ...history
          .filter((message) => message.role === "user")
          .map((message) => ({ role: "user" as const, content: message.content })),
      ],
    });
    const encoder = new TextEncoder();
    let assistantText = "";
    const responseStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of gatewayStream) {
            if ("choices" in event) {
              const delta = event.choices[0]?.delta.content;
              if (delta) {
                assistantText += delta;
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "delta", delta })}\n\n`));
              }
            }
          }
          if (!assistantText.trim()) throw new Error("Empty response");
          const trustedDatabase = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);
          const { error: saveError } = await trustedDatabase.from("ai_chat_messages").insert({
            thread_id: thread.id,
            role: "assistant",
            content: assistantText,
          });
          if (saveError) throw saveError;
          await trustedDatabase.from("ai_chat_threads").update({ updated_at: new Date().toISOString() }).eq("id", thread.id);
          controller.enqueue(encoder.encode("data: {\"type\":\"done\"}\n\n"));
        } catch (error) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", message: safeErrorMessage(error) })}\n\n`));
        } finally {
          controller.close();
        }
      },
    });
    return new Response(responseStream, { headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: safeErrorMessage(error) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});