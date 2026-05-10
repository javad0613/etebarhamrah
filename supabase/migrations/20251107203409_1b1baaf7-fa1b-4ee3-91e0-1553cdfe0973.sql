-- Create storage bucket for credit documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('credit-documents', 'credit-documents', false)
ON CONFLICT (id) DO NOTHING;

-- RLS policies for credit-documents bucket
CREATE POLICY "Users can upload their own credit documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'credit-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view their own credit documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'credit-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Admins can view all credit documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'credit-documents' AND
  is_admin()
);

CREATE POLICY "Users can update their own credit documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'credit-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own credit documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'credit-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);