REVOKE ALL PRIVILEGES ON TABLE public.donations FROM anon;
REVOKE ALL PRIVILEGES ON TABLE public.donations FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.donations TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.donations TO service_role;

DROP POLICY IF EXISTS "Anyone can insert donations" ON public.donations;
DROP POLICY IF EXISTS "View own or admin donations" ON public.donations;
DROP POLICY IF EXISTS "Admins can update donations" ON public.donations;
DROP POLICY IF EXISTS "No deletes on donations" ON public.donations;

CREATE POLICY "Donors can create their own pledged donations"
ON public.donations
FOR INSERT
TO authenticated
WITH CHECK (
  donor_user_id = auth.uid()
  AND status = 'pledged'
  AND length(trim(donor_name)) BETWEEN 1 AND 100
  AND length(trim(donor_phone)) BETWEEN 0 AND 30
);

CREATE POLICY "Donors can view their own donations and admins can view all"
ON public.donations
FOR SELECT
TO authenticated
USING (
  donor_user_id = auth.uid()
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Only admins can update donations"
ON public.donations
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

REVOKE ALL PRIVILEGES ON TABLE public.upi_payment_starts FROM anon;
REVOKE ALL PRIVILEGES ON TABLE public.upi_payment_starts FROM authenticated;
GRANT INSERT ON TABLE public.upi_payment_starts TO anon, authenticated;
GRANT SELECT ON TABLE public.upi_payment_starts TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.upi_payment_starts TO service_role;

DROP POLICY IF EXISTS "Anyone can record a UPI payment start" ON public.upi_payment_starts;
CREATE POLICY "Visitors can record a bounded UPI payment start"
ON public.upi_payment_starts
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(donor_name)) BETWEEN 1 AND 100
  AND amount > 0
  AND amount <= 10000000
);

REVOKE ALL PRIVILEGES ON TABLE public.admin_notifications FROM anon;
REVOKE ALL PRIVILEGES ON TABLE public.admin_notifications FROM authenticated;
GRANT SELECT, UPDATE ON TABLE public.admin_notifications TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.admin_notifications TO service_role;