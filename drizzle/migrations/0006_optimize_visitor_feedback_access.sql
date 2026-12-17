DROP POLICY IF EXISTS "Admins can view visitor feedback" ON public.visitor_feedback;

CREATE POLICY "Admins can view visitor feedback"
ON public.visitor_feedback
FOR SELECT
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::app_role)));