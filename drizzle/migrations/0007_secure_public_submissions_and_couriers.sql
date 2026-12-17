ALTER TABLE public.courier_requests
  ADD COLUMN IF NOT EXISTS sender_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS courier_requests_sender_user_id_created_at_idx
  ON public.courier_requests (sender_user_id, created_at DESC);

DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "No updates allowed on contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "No deletes allowed on contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Only admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Anyone can submit volunteer registrations" ON public.volunteer_registrations;
DROP POLICY IF EXISTS "No updates allowed on volunteer registrations" ON public.volunteer_registrations;
DROP POLICY IF EXISTS "No deletes allowed on volunteer registrations" ON public.volunteer_registrations;
DROP POLICY IF EXISTS "Only admins can view volunteer registrations" ON public.volunteer_registrations;
CREATE POLICY "Admins can view volunteer registrations"
  ON public.volunteer_registrations FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Anyone can submit courier requests" ON public.courier_requests;
DROP POLICY IF EXISTS "No deletes on courier requests" ON public.courier_requests;
DROP POLICY IF EXISTS "Only admins can view courier requests" ON public.courier_requests;
DROP POLICY IF EXISTS "Only admins can update courier requests" ON public.courier_requests;
CREATE POLICY "Admins can view courier requests"
  ON public.courier_requests FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can update courier requests"
  ON public.courier_requests FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Anyone can register as delivery partner" ON public.delivery_partners;
DROP POLICY IF EXISTS "No deletes on delivery partners" ON public.delivery_partners;
DROP POLICY IF EXISTS "Only admins can view delivery partners" ON public.delivery_partners;
DROP POLICY IF EXISTS "Only admins can update delivery partners" ON public.delivery_partners;
CREATE POLICY "Admins can view delivery partners"
  ON public.delivery_partners FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can update delivery partners"
  ON public.delivery_partners FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Admins can update orphanages" ON public.orphanages;
DROP POLICY IF EXISTS "Admins can view all orphanages" ON public.orphanages;
CREATE POLICY "Visitors can view verified orphanages"
  ON public.orphanages FOR SELECT TO anon
  USING (is_verified = true);
CREATE POLICY "Signed-in users can view permitted orphanages"
  ON public.orphanages FOR SELECT TO authenticated
  USING (
    is_verified = true
    OR user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );
CREATE POLICY "Admins can update orphanages"
  ON public.orphanages FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Admins can insert needs" ON public.urgent_needs;
DROP POLICY IF EXISTS "Admins can update needs" ON public.urgent_needs;
CREATE POLICY "Authorized users can add needs"
  ON public.urgent_needs FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR orphanage_id IN (
      SELECT id FROM public.orphanages WHERE user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY "Authorized users can update needs"
  ON public.urgent_needs FOR UPDATE TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR orphanage_id IN (
      SELECT id FROM public.orphanages WHERE user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR orphanage_id IN (
      SELECT id FROM public.orphanages WHERE user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can update roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can delete roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can update roles"
  ON public.user_roles FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Admins can view verification docs" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload verification docs" ON storage.objects;
CREATE POLICY "Owners and admins can view verification docs"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    )
  );
CREATE POLICY "Owners can upload verification docs"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'verification-docs'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
CREATE POLICY "Owners can delete verification docs"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE OR REPLACE FUNCTION public.get_my_courier_requests(_phone text)
RETURNS TABLE (
  id uuid,
  item_type text,
  quantity integer,
  delivery_address text,
  status public.courier_status,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, item_type, quantity, delivery_address, status, created_at, updated_at
  FROM public.courier_requests
  WHERE sender_user_id = (SELECT auth.uid())
    AND sender_phone = btrim(_phone)
  ORDER BY created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.verify_delivery_otp(_request_id uuid, _otp text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _found boolean;
BEGIN
  IF _otp !~ '^[0-9]{6}$' THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.courier_requests
    WHERE id = _request_id
      AND status = 'out_for_delivery'
      AND otp_code = _otp
      AND (
        sender_user_id = (SELECT auth.uid())
        OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
      )
  ) INTO _found;

  IF NOT _found THEN
    RETURN false;
  END IF;

  UPDATE public.courier_requests
  SET status = 'delivered', updated_at = now(), otp_code = NULL
  WHERE id = _request_id
    AND status = 'out_for_delivery'
    AND otp_code = _otp;

  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.lookup_courier_by_phone(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_courier_by_phone(text) TO service_role;
REVOKE ALL ON FUNCTION public.get_my_courier_requests(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_courier_requests(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.verify_delivery_otp(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verify_delivery_otp(uuid, text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;