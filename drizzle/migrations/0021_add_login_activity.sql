CREATE TABLE public.login_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  provider TEXT NOT NULL DEFAULT 'email',
  signed_in_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX login_activity_signed_in_at_idx ON public.login_activity (signed_in_at DESC);
CREATE INDEX login_activity_user_id_idx ON public.login_activity (user_id);

GRANT SELECT ON public.login_activity TO authenticated;
GRANT ALL ON public.login_activity TO service_role;

ALTER TABLE public.login_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators can view login activity"
ON public.login_activity
FOR SELECT
TO authenticated
USING (public.has_role((SELECT auth.uid()), 'admin'));
