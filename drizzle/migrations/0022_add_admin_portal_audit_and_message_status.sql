ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS admin_status TEXT NOT NULL DEFAULT 'unread';

CREATE INDEX IF NOT EXISTS contact_messages_admin_status_created_at_idx
  ON public.contact_messages (admin_status, created_at DESC);

CREATE TABLE public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX admin_activity_logs_created_at_idx ON public.admin_activity_logs (created_at DESC);
CREATE INDEX admin_activity_logs_admin_user_id_idx ON public.admin_activity_logs (admin_user_id);
CREATE INDEX admin_activity_logs_target_idx ON public.admin_activity_logs (target_type, target_id);

GRANT SELECT ON public.admin_activity_logs TO authenticated;
GRANT ALL ON public.admin_activity_logs TO service_role;

ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators can view audit activity"
ON public.admin_activity_logs
FOR SELECT
TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

REVOKE SELECT ON public.login_activity FROM anon;
