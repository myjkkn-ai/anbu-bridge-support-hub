DROP POLICY IF EXISTS "Anyone can insert visits" ON public.site_visits;
DROP POLICY IF EXISTS "Anyone can count visits" ON public.site_visits;
REVOKE ALL ON TABLE public.site_visits FROM anon, authenticated;
GRANT ALL ON TABLE public.site_visits TO service_role;

DROP POLICY IF EXISTS "Anyone can register orphanage" ON public.orphanages;

REVOKE EXECUTE ON FUNCTION public.create_admin_notification() FROM PUBLIC, anon, authenticated;