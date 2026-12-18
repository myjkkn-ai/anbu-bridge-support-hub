ALTER TABLE public.contact_messages
  ADD COLUMN application_status text NOT NULL DEFAULT 'pending'
  CHECK (application_status IN ('pending', 'otp_sent', 'confirmed', 'completed'));

CREATE INDEX contact_messages_help_application_status_created_at_idx
  ON public.contact_messages (application_status, created_at DESC)
  WHERE service_key IN ('teaching', 'cooking', 'care', 'counseling');

CREATE POLICY "Admins can update contact message status"
  ON public.contact_messages FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));