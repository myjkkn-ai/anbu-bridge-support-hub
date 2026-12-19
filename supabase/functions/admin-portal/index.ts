import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.24.2";

const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("overview") }),
  z.object({ action: z.literal("list_users"), search: z.string().trim().max(100).optional() }),
  z.object({ action: z.literal("list_donations"), status: z.string().trim().max(40).optional() }),
  z.object({ action: z.literal("list_login_activity") }),
  z.object({ action: z.literal("list_requests"), status: z.string().trim().max(40).optional(), moduleKey: z.string().trim().max(40).optional() }),
  z.object({ action: z.literal("list_messages"), status: z.enum(["unread", "read", "resolved"]).optional() }),
  z.object({ action: z.literal("update_user_status"), userId: z.string().uuid(), active: z.boolean() }),
  z.object({ action: z.literal("update_donation"), donationId: z.string().uuid(), status: z.enum(["pledged", "confirmed", "delivered", "cancelled"]), notes: z.string().trim().max(1500).optional() }),
  z.object({ action: z.literal("update_request"), requestId: z.string().uuid(), status: z.enum(["submitted", "under_review", "approved", "rejected", "fulfilled", "closed"]), notes: z.string().trim().max(1500).optional() }),
  z.object({ action: z.literal("update_message"), messageId: z.string().uuid(), status: z.enum(["unread", "read", "resolved"]) }),
  z.object({ action: z.literal("record_logout") }),
]);

const response = (body: Record<string, unknown>, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", ...corsHeaders },
});

const writeAudit = async (database: ReturnType<typeof createClient>, adminUserId: string, action: string, targetType: string, targetId: string | null, details: Record<string, unknown> = {}) => {
  await database.from("admin_activity_logs").insert({ admin_user_id: adminUserId, action, target_type: targetType, target_id: targetId, details });
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);

  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return response({ error: "Invalid administrator request" }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = req.headers.get("Authorization");
  if (!url || !anonKey || !serviceKey) return response({ error: "Service unavailable" }, 503);
  if (!authorization) return response({ error: "Sign in required" }, 401);

  const caller = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user?.email_confirmed_at) return response({ error: "Verified administrator sign-in required" }, 401);
  const { data: role, error: roleError } = await caller.from("user_roles").select("id").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  if (roleError || !role) return response({ error: "Administrator access required" }, 403);

  const database = createClient(url, serviceKey);
  const input = parsed.data;

  if (input.action === "overview") {
    const [users, donations, completedDonations, pendingRequests, approvedRequests, rejectedRequests, activeContent, contactMessages, notifications, activity] = await Promise.all([
      database.from("profiles").select("user_id", { count: "exact", head: true }),
      database.from("donations").select("id", { count: "exact", head: true }),
      database.from("donations").select("id", { count: "exact", head: true }).in("status", ["confirmed", "delivered"]),
      database.from("facility_requests").select("id", { count: "exact", head: true }).in("status", ["submitted", "under_review"]),
      database.from("facility_requests").select("id", { count: "exact", head: true }).eq("status", "approved"),
      database.from("facility_requests").select("id", { count: "exact", head: true }).eq("status", "rejected"),
      database.from("facility_content").select("module_key").eq("is_published", true),
      database.from("contact_messages").select("id", { count: "exact", head: true }),
      database.from("admin_notifications").select("id,event_type,title,details,created_at,read_at").order("created_at", { ascending: false }).limit(8),
      database.from("admin_activity_logs").select("id,action,target_type,target_id,details,created_at").order("created_at", { ascending: false }).limit(12),
    ]);
    const queryError = [users, donations, completedDonations, pendingRequests, approvedRequests, rejectedRequests, activeContent, contactMessages, notifications, activity].find((result) => result.error)?.error;
    if (queryError) return response({ error: "Unable to load portal data" }, 500);
    return response({
      stats: {
        totalUsers: users.count ?? 0,
        totalDonations: donations.count ?? 0,
        completedDonations: completedDonations.count ?? 0,
        pendingRequests: pendingRequests.count ?? 0,
        approvedRequests: approvedRequests.count ?? 0,
        rejectedRequests: rejectedRequests.count ?? 0,
        activeSupportCategories: new Set((activeContent.data ?? []).map((item) => item.module_key)).size,
        totalContactMessages: contactMessages.count ?? 0,
      },
      notifications: notifications.data ?? [],
      activity: activity.data ?? [],
    }, 200);
  }

  if (input.action === "list_users") {
    const { data: userResult, error } = await database.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) return response({ error: "Unable to load users" }, 500);
    const { data: profiles, error: profilesError } = await database.from("profiles").select("user_id,full_name,account_type,created_at");
    if (profilesError) return response({ error: "Unable to load users" }, 500);
    const profileByUserId = new Map((profiles ?? []).map((profile) => [profile.user_id, profile]));
    const search = input.search?.toLowerCase() ?? "";
    const users = userResult.users.map((account) => {
      const profile = profileByUserId.get(account.id);
      return {
        id: account.id,
        name: profile?.full_name || account.user_metadata?.full_name || account.user_metadata?.name || "Registered user",
        email: account.email ?? "",
        accountType: profile?.account_type ?? account.app_metadata?.provider ?? "email",
        registeredAt: profile?.created_at ?? account.created_at,
        emailConfirmed: Boolean(account.email_confirmed_at),
        active: !account.banned_until || new Date(account.banned_until) <= new Date(),
      };
    }).filter((account) => !search || account.name.toLowerCase().includes(search) || account.email.toLowerCase().includes(search));
    return response({ users }, 200);
  }

  if (input.action === "list_donations") {
    let query = database.from("donations").select("id,donor_name,donor_email,donor_phone,donation_type,amount,items_description,status,notes,created_at").order("created_at", { ascending: false }).limit(200);
    if (input.status) query = query.eq("status", input.status);
    const { data, error } = await query;
    if (error) return response({ error: "Unable to load donations" }, 500);
    return response({ donations: data ?? [] }, 200);
  }

  if (input.action === "list_login_activity") {
    const { data, error } = await database.from("login_activity").select("id,email,full_name,provider,signed_in_at").order("signed_in_at", { ascending: false }).limit(100);
    if (error) return response({ error: "Unable to load login activity" }, 500);
    return response({ activity: data ?? [] }, 200);
  }

  if (input.action === "list_requests") {
    let query = database.from("facility_requests").select("id,module_key,request_type,category,details,status,admin_notes,created_at,updated_at").order("created_at", { ascending: false }).limit(200);
    if (input.status) query = query.eq("status", input.status);
    if (input.moduleKey) query = query.eq("module_key", input.moduleKey);
    const { data, error } = await query;
    if (error) return response({ error: "Unable to load support requests" }, 500);
    return response({ requests: data ?? [] }, 200);
  }

  if (input.action === "list_messages") {
    let query = database.from("contact_messages").select("id,name,email,phone,message,service_key,application_status,admin_status,created_at").order("created_at", { ascending: false }).limit(200);
    if (input.status) query = query.eq("admin_status", input.status);
    const { data, error } = await query;
    if (error) return response({ error: "Unable to load messages" }, 500);
    return response({ messages: data ?? [] }, 200);
  }

  if (input.action === "update_user_status") {
    if (input.userId === user.id) return response({ error: "You cannot deactivate your own administrator account" }, 400);
    const { error } = await database.auth.admin.updateUserById(input.userId, { ban_duration: input.active ? "none" : "876000h" });
    if (error) return response({ error: "Unable to update user access" }, 500);
    await writeAudit(database, user.id, input.active ? "user_activated" : "user_deactivated", "user", input.userId);
    return response({ success: true }, 200);
  }

  if (input.action === "update_donation") {
    const { error } = await database.from("donations").update({ status: input.status, notes: input.notes || null, updated_at: new Date().toISOString() }).eq("id", input.donationId);
    if (error) return response({ error: "Unable to update donation" }, 500);
    await writeAudit(database, user.id, "donation_status_updated", "donation", input.donationId, { status: input.status });
    return response({ success: true }, 200);
  }

  if (input.action === "update_request") {
    if (input.status === "rejected" && !input.notes) return response({ error: "A rejection reason is required" }, 400);
    const { error } = await database.from("facility_requests").update({ status: input.status, admin_notes: input.notes || "", updated_at: new Date().toISOString() }).eq("id", input.requestId);
    if (error) return response({ error: "Unable to update support request" }, 500);
    await writeAudit(database, user.id, `support_request_${input.status}`, "facility_request", input.requestId, { status: input.status });
    return response({ success: true }, 200);
  }

  if (input.action === "update_message") {
    const { error } = await database.from("contact_messages").update({ admin_status: input.status }).eq("id", input.messageId);
    if (error) return response({ error: "Unable to update message" }, 500);
    await writeAudit(database, user.id, `message_${input.status}`, "contact_message", input.messageId, { status: input.status });
    return response({ success: true }, 200);
  }

  await writeAudit(database, user.id, "admin_logged_out", "administrator", user.id);
  return response({ success: true }, 200);
});
