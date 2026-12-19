DROP POLICY IF EXISTS "Users create their own facility requests" ON public.facility_requests;
CREATE POLICY "Users create submitted facility requests" ON public.facility_requests
FOR INSERT TO authenticated
WITH CHECK (
  requester_id = (SELECT auth.uid())
  AND status = 'submitted'
);