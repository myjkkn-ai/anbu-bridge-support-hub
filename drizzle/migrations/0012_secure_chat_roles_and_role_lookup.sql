DROP POLICY IF EXISTS "Users can add messages to their own AI chat threads" ON public.ai_chat_messages;

CREATE POLICY "Users can add user messages to their own AI chat threads"
ON public.ai_chat_messages
FOR INSERT
TO authenticated
WITH CHECK (
  role = 'user'
  AND thread_id IN (
    SELECT id FROM public.ai_chat_threads
    WHERE user_id = (SELECT auth.uid())
  )
);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    _user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = (SELECT auth.uid())
        AND role = _role
    )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;