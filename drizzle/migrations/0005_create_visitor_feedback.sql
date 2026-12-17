CREATE TABLE public.visitor_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email text,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  feedback text NOT NULL CHECK (length(trim(feedback)) BETWEEN 10 AND 1500),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT visitor_feedback_name_length CHECK (name IS NULL OR length(trim(name)) BETWEEN 1 AND 100),
  CONSTRAINT visitor_feedback_email_length CHECK (email IS NULL OR length(trim(email)) BETWEEN 3 AND 255)
);

CREATE INDEX visitor_feedback_created_at_idx
  ON public.visitor_feedback (created_at DESC);

GRANT SELECT ON public.visitor_feedback TO authenticated;
GRANT ALL ON public.visitor_feedback TO service_role;

ALTER TABLE public.visitor_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view visitor feedback"
ON public.visitor_feedback
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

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
    WHEN 'visitor_feedback' THEN
      notification_title := 'புதிய பார்வையாளர் கருத்து';
      notification_details := coalesce(nullif(trim(NEW.name), ''), 'பெயரில்லா பார்வையாளர்') || ' ' || NEW.rating || '/5 மதிப்பீடு அளித்துள்ளார்.';
  END CASE;

  INSERT INTO public.admin_notifications (event_type, title, details, amount, source_id)
  VALUES (TG_TABLE_NAME, notification_title, notification_details, notification_amount, NEW.id);

  RETURN NEW;
END;
$$;

CREATE TRIGGER notify_admin_on_visitor_feedback
AFTER INSERT ON public.visitor_feedback
FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();