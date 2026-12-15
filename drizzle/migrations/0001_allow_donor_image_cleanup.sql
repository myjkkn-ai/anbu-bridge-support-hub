CREATE POLICY "Donors can delete their own donation images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'donor-documents'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);