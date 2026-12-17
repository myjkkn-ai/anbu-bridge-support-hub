DROP POLICY IF EXISTS "Authorized users can add needs" ON public.urgent_needs;
DROP POLICY IF EXISTS "Authorized users can update needs" ON public.urgent_needs;
CREATE POLICY "Admins can add needs"
  ON public.urgent_needs FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can update needs"
  ON public.urgent_needs FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));