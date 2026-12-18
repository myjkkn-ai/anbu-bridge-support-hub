ALTER TABLE public.contact_messages
  ADD COLUMN service_key text;

CREATE INDEX contact_messages_service_key_created_at_idx
  ON public.contact_messages (service_key, created_at DESC)
  WHERE service_key IS NOT NULL;

CREATE OR REPLACE FUNCTION public.create_admin_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE notification_title text; notification_details text; notification_amount numeric;
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'contact_messages' THEN
      IF NEW.service_key IS NOT NULL THEN
        notification_title := 'New service help request';
        notification_details := NEW.name || ' requested help with ' || NEW.service_key || '.';
      ELSE
        notification_title := 'புதிய தொடர்பு செய்தி';
        notification_details := NEW.name || ' அவர்களிடமிருந்து புதிய செய்தி வந்துள்ளது.';
      END IF;
    WHEN 'volunteer_registrations' THEN notification_title := 'புதிய தன்னார்வலர் பதிவு'; notification_details := NEW.name || ' தன்னார்வலராக பதிவு செய்துள்ளார்.';
    WHEN 'courier_requests' THEN notification_title := 'புதிய கூரியர் கோரிக்கை'; notification_details := NEW.sender_name || ' கூரியர் கோரிக்கையை அனுப்பியுள்ளார்.';
    WHEN 'delivery_partners' THEN notification_title := 'புதிய டெலிவரி பார்ட்னர் பதிவு'; notification_details := NEW.name || ' டெலிவரி பார்ட்னராக பதிவு செய்துள்ளார்.';
    WHEN 'orphanages' THEN notification_title := 'புதிய இல்லம் பதிவு'; notification_details := NEW.name || ' சரிபார்ப்புக்காக பதிவு செய்யப்பட்டுள்ளது.';
    WHEN 'donations' THEN notification_title := 'புதிய தான பதிவு'; notification_details := NEW.donor_name || ' தானத்தை பதிவு செய்துள்ளார்.'; notification_amount := NEW.amount;
    WHEN 'urgent_needs' THEN notification_title := 'புதிய அவசர தேவை'; notification_details := NEW.title || ' என்ற தேவையை சேர்த்துள்ளனர்.';
    WHEN 'upi_payment_starts' THEN notification_title := 'UPI கட்டணம் தொடங்கப்பட்டது'; notification_details := NEW.donor_name || ' UPI app-ல் கட்டணத்தைத் தொடங்கியுள்ளார்.'; notification_amount := NEW.amount;
    WHEN 'visitor_feedback' THEN notification_title := 'புதிய பார்வையாளர் கருத்து'; notification_details := coalesce(nullif(trim(NEW.name), ''), 'பெயரில்லா பார்வையாளர்') || ' ' || NEW.rating || '/5 மதிப்பீடு அளித்துள்ளார்.';
    WHEN 'facility_requests' THEN notification_title := 'New facility request'; notification_details := 'A ' || NEW.module_key || ' ' || NEW.request_type || ' was submitted.';
  END CASE;
  INSERT INTO public.admin_notifications (event_type, title, details, amount, source_id) VALUES (TG_TABLE_NAME, notification_title, notification_details, notification_amount, NEW.id);
  RETURN NEW;
END;
$function$;