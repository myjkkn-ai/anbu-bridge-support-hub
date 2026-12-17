CREATE TABLE public.facility_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_key text NOT NULL CHECK (module_key IN ('books', 'clothes', 'medical-aid', 'toys', 'food-items', 'financial-aid')),
  content_type text NOT NULL CHECK (content_type IN ('category', 'course', 'subject', 'unit', 'chapter', 'study_material', 'story', 'item', 'support_info', 'eligibility', 'document_requirement', 'activity', 'kit')),
  parent_id uuid REFERENCES public.facility_content(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  summary text NOT NULL DEFAULT '' CHECK (char_length(summary) <= 500),
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 20000),
  image_url text CHECK (image_url IS NULL OR char_length(image_url) <= 2000),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  position integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX facility_content_public_list_idx ON public.facility_content (module_key, content_type, position, created_at DESC) WHERE is_published;
CREATE INDEX facility_content_parent_idx ON public.facility_content (parent_id, position, created_at DESC);
GRANT SELECT ON public.facility_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.facility_content TO authenticated;
GRANT ALL ON public.facility_content TO service_role;
ALTER TABLE public.facility_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can read published facility content" ON public.facility_content FOR SELECT TO anon USING (is_published);
CREATE POLICY "Signed-in users read published facility content and admins read all" ON public.facility_content FOR SELECT TO authenticated USING (is_published OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins manage facility content" ON public.facility_content FOR ALL TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.facility_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_key text NOT NULL CHECK (module_key IN ('books', 'clothes', 'medical-aid', 'toys', 'food-items', 'financial-aid')),
  request_type text NOT NULL CHECK (request_type IN ('request', 'donation', 'application', 'emergency')),
  category text NOT NULL DEFAULT '' CHECK (char_length(category) <= 100),
  details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 3000),
  document_path text CHECK (document_path IS NULL OR char_length(document_path) <= 500),
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'rejected', 'fulfilled', 'closed')),
  admin_notes text NOT NULL DEFAULT '' CHECK (char_length(admin_notes) <= 3000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX facility_requests_owner_idx ON public.facility_requests (requester_id, created_at DESC);
CREATE INDEX facility_requests_admin_idx ON public.facility_requests (status, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.facility_requests TO authenticated;
GRANT ALL ON public.facility_requests TO service_role;
ALTER TABLE public.facility_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users create their own facility requests" ON public.facility_requests FOR INSERT TO authenticated WITH CHECK (requester_id = (SELECT auth.uid()));
CREATE POLICY "Users view their own facility requests or admins view all" ON public.facility_requests FOR SELECT TO authenticated USING (requester_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Users update their own open facility requests or admins update all" ON public.facility_requests FOR UPDATE TO authenticated USING ((requester_id = (SELECT auth.uid()) AND status = 'submitted') OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((requester_id = (SELECT auth.uid()) AND status = 'submitted') OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Users delete their own submitted facility requests or admins delete all" ON public.facility_requests FOR DELETE TO authenticated USING ((requester_id = (SELECT auth.uid()) AND status = 'submitted') OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.library_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id uuid NOT NULL REFERENCES public.facility_content(id) ON DELETE CASCADE,
  progress_percent integer NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, content_id)
);
CREATE INDEX library_bookmarks_owner_idx ON public.library_bookmarks (user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_bookmarks TO authenticated;
GRANT ALL ON public.library_bookmarks TO service_role;
ALTER TABLE public.library_bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Readers manage their own bookmarks" ON public.library_bookmarks FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users upload their own facility documents" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'facility-documents' AND (storage.foldername(name))[1] = (SELECT auth.uid()::text));
CREATE POLICY "Users read their own facility documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'facility-documents' AND ((storage.foldername(name))[1] = (SELECT auth.uid()::text) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))));
CREATE POLICY "Users update their own facility documents" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'facility-documents' AND ((storage.foldername(name))[1] = (SELECT auth.uid()::text) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))) WITH CHECK (bucket_id = 'facility-documents' AND ((storage.foldername(name))[1] = (SELECT auth.uid()::text) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))));
CREATE POLICY "Users delete their own facility documents" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'facility-documents' AND ((storage.foldername(name))[1] = (SELECT auth.uid()::text) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))));

CREATE OR REPLACE FUNCTION public.create_admin_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE notification_title text; notification_details text; notification_amount numeric;
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'contact_messages' THEN notification_title := 'புதிய தொடர்பு செய்தி'; notification_details := NEW.name || ' அவர்களிடமிருந்து புதிய செய்தி வந்துள்ளது.';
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
CREATE TRIGGER notify_admin_on_facility_request AFTER INSERT ON public.facility_requests FOR EACH ROW EXECUTE FUNCTION public.create_admin_notification();