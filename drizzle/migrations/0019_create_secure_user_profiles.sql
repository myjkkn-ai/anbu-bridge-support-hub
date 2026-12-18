CREATE TABLE public.profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  avatar_url TEXT,
  account_type TEXT NOT NULL DEFAULT 'email' CHECK (account_type IN ('email', 'google', 'lovable')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.create_profile_for_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, phone, avatar_url, account_type)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(trim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')), ''),
      split_part(COALESCE(NEW.email, ''), '@', 1),
      ''
    ),
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), ''),
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture', '')), ''),
    CASE COALESCE(NEW.raw_app_meta_data ->> 'provider', '')
      WHEN 'google' THEN 'google'
      WHEN 'lovable' THEN 'lovable'
      ELSE 'email'
    END
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_profile_identity_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.account_type IS DISTINCT FROM OLD.account_type
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Profile identity fields cannot be changed';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER create_profile_after_auth_signup
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_profile_for_auth_user();

CREATE TRIGGER protect_profile_updates
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_identity_fields();

INSERT INTO public.profiles (user_id, full_name, phone, avatar_url, account_type, created_at, updated_at)
SELECT
  u.id,
  COALESCE(
    NULLIF(trim(COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name')), ''),
    split_part(COALESCE(u.email, ''), '@', 1),
    ''
  ),
  NULLIF(trim(COALESCE(u.raw_user_meta_data ->> 'phone', '')), ''),
  NULLIF(trim(COALESCE(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture', '')), ''),
  CASE COALESCE(u.raw_app_meta_data ->> 'provider', '')
    WHEN 'google' THEN 'google'
    WHEN 'lovable' THEN 'lovable'
    ELSE 'email'
  END,
  u.created_at,
  now()
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;