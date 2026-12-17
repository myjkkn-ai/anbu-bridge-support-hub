DROP POLICY IF EXISTS "Public can view active needs" ON public.urgent_needs;
CREATE POLICY "Visitors can view approved active needs"
  ON public.urgent_needs FOR SELECT TO anon
  USING (
    status = 'active'
    AND orphanage_id IN (
      SELECT id FROM public.orphanages WHERE is_verified = true
    )
  );
CREATE POLICY "Signed-in users can view permitted needs"
  ON public.urgent_needs FOR SELECT TO authenticated
  USING (
    (
      status = 'active'
      AND orphanage_id IN (
        SELECT id FROM public.orphanages WHERE is_verified = true
      )
    )
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR orphanage_id IN (
      SELECT id FROM public.orphanages WHERE user_id = (SELECT auth.uid())
    )
  );