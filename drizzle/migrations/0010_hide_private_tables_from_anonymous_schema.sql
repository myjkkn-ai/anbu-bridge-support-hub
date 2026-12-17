CREATE POLICY "No direct access to visit records"
  ON public.site_visits FOR ALL TO public
  USING (false)
  WITH CHECK (false);

REVOKE ALL ON TABLE public.ai_chat_messages, public.ai_chat_threads, public.admin_notifications,
  public.contact_messages, public.courier_requests, public.delivery_partners,
  public.donations, public.user_roles, public.visitor_feedback,
  public.volunteer_registrations
FROM anon;