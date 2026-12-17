CREATE TABLE public.admin_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  title text NOT NULL,
  details text,
  amount numeric,
  source_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);

ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view submission notifications"
ON public.admin_notifications
FOR SELECT
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can mark submission notifications read"
ON public.admin_notifications
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX admin_notifications_created_at_idx
ON public.admin_notifications (created_at DESC);

CREATE TABLE public.upi_payment_starts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL,
  amount numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.upi_payment_starts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record a UPI payment start"
ON public.upi_payment_starts
FOR INSERT
TO anon, authenticated
WITH CHECK (length(trim(donor_name)) > 0 AND amount > 0);

CREATE POLICY "Admins can view UPI payment starts"
ON public.upi_payment_starts
FOR SELECT
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX upi_payment_starts_created_at_idx
ON public.upi_payment_starts (created_at DESC);

CREATE OR REPLACE FUNCTION public.create_admin_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  notification_title text;
  notification_details text;
  notification_amount numeric;
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'contact_messages' THEN
      notification_title := 'புதிய தொடர்பு செய்தி';
      notification_details := NEW.name || ' அவர்களிடமிருந்து புதிய செய்தி வந்துள்ளது.';
    WHEN 'volunteer_registrations' THEN
      notification_title := 'புதிய தன்னார்வலர் பதிவு';
      notification_details := NEW.name || ' தன்னார்வலராக பதிவு செய்துள்ளார்.';
    WHEN 'courier_requests' THEN
      notification_title := 'புதிய கூரியர் கோரிக்கை';
      notification_details := NEW.sender_name || ' கூரியர் கோரிக்கையை அனுப்பியுள்ளார்.';
    WHEN 'delivery_partners' THEN
      notification_title := 'புதிய டெலிவரி பார்ட்னர் பதிவு';
      notification_details := NEW.name || ' டெலிவரி பார்ட்னராக பதிவு செய்துள்ளார்.';
    WHEN 'orphanages' THEN
      notification_title := 'புதிய இல்லம் பதிவு';
      notification_details := NEW.name || ' சரிபார்ப்புக்காக பதிவு செய்யப்பட்டுள்ளது.';
    WHEN 'donations' THEN
      notification_title := 'புதிய தான பதிவு';
      notification_details := NEW.donor_name || ' தானத்தை பதிவு செய்துள்ளார்.';
      notification_amount := NEW.amount;
    WHEN 'urgent_needs' THEN
      notification_title := 'புதிய அவசர தேவை';
      notification_details := NEW.title || ' என்ற தேவையை சேர்த்துள்ளனர்.';
    WHEN 'upi_payment_starts' THEN
      notification_title := 'UPI கட்டணம் தொடங்கப்பட்டது';
      notification_details := NEW.donor_name || ' UPI app-ல் கட்டணத்தைத் தொடங்கியுள்ளார்.';
      notification_amount := NEW.amount;
  END CASE;

  INSERT INTO public.admin_notifications (event_type, title, details, amount, source_id)
  VALUES (TG_TABLE_NAME, notification_title, notification_details, notification_amount, NEW.id);

  RETURN NEW;
END;
$$;

CREATE TRIGGER notify_admin_on_contact_message
AFTER INSERT ON public.contact_messages
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_volunteer_registration
AFTER INSERT ON public.volunteer_registrations
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_courier_request
AFTER INSERT ON public.courier_requests
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_delivery_partner
AFTER INSERT ON public.delivery_partners
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_orphanage
AFTER INSERT ON public.orphanages
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_donation
AFTER INSERT ON public.donations
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_urgent_need
AFTER INSERT ON public.urgent_needs
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();

CREATE TRIGGER notify_admin_on_upi_payment_start
AFTER INSERT ON public.upi_payment_starts
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();