ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS donor_address TEXT,
  ADD COLUMN IF NOT EXISTS donor_photo_path TEXT,
  ADD COLUMN IF NOT EXISTS family_photo_path TEXT,
  ADD COLUMN IF NOT EXISTS photo_consent BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS donations_donor_user_created_at_idx
  ON public.donations (donor_user_id, created_at DESC);

CREATE POLICY "Donors can upload their own donation images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'donor-documents'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

CREATE POLICY "Donors and admins can view donation images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'donor-documents'
  AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
  )
);