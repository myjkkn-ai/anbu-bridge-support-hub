ALTER TABLE public.delivery_partners
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'pending';

ALTER TABLE public.delivery_partners
  DROP CONSTRAINT IF EXISTS delivery_partners_approval_status_check;
ALTER TABLE public.delivery_partners
  ADD CONSTRAINT delivery_partners_approval_status_check
  CHECK (approval_status IN ('pending', 'approved', 'suspended'));

CREATE UNIQUE INDEX IF NOT EXISTS delivery_partners_user_id_unique_idx
  ON public.delivery_partners (user_id)
  WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS delivery_partners_user_id_idx
  ON public.delivery_partners (user_id);

ALTER TABLE public.courier_requests
  ADD COLUMN IF NOT EXISTS otp_hash text,
  ADD COLUMN IF NOT EXISTS otp_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS otp_attempt_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS otp_last_sent_at timestamptz;

ALTER TABLE public.courier_requests
  DROP CONSTRAINT IF EXISTS courier_requests_otp_attempt_count_check;
ALTER TABLE public.courier_requests
  ADD CONSTRAINT courier_requests_otp_attempt_count_check
  CHECK (otp_attempt_count >= 0 AND otp_attempt_count <= 5);

CREATE INDEX IF NOT EXISTS courier_requests_partner_status_updated_idx
  ON public.courier_requests (delivery_partner_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS courier_requests_status_created_idx
  ON public.courier_requests (status, created_at DESC);

COMMENT ON COLUMN public.courier_requests.otp_code IS 'DEPRECATED: replaced by otp_hash, otp_expires_at, otp_attempt_count and otp_last_sent_at; do not store or expose delivery OTPs in this field.';