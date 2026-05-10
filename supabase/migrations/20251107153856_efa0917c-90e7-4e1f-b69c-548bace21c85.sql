-- Create OTP codes table
CREATE TABLE IF NOT EXISTS public.otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT NOT NULL,
  otp TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  attempts INTEGER DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE
);

-- Enable RLS
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;

-- Create index for faster lookups
CREATE INDEX idx_otp_codes_phone ON public.otp_codes(phone);
CREATE INDEX idx_otp_codes_expires_at ON public.otp_codes(expires_at);

-- RLS Policies
CREATE POLICY "Anyone can insert OTP codes"
ON public.otp_codes
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can select their own OTP"
ON public.otp_codes
FOR SELECT
USING (true);

CREATE POLICY "Anyone can update their own OTP"
ON public.otp_codes
FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete expired OTP"
ON public.otp_codes
FOR DELETE
USING (expires_at < NOW());

-- Create function to clean up expired OTPs
CREATE OR REPLACE FUNCTION public.cleanup_expired_otps()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.otp_codes WHERE expires_at < NOW();
END;
$$;

-- Create rate limiting table
CREATE TABLE IF NOT EXISTS public.otp_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT NOT NULL,
  attempts INTEGER DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(phone)
);

-- Enable RLS
ALTER TABLE public.otp_rate_limits ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rate limits
CREATE POLICY "Anyone can insert rate limits"
ON public.otp_rate_limits
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can select rate limits"
ON public.otp_rate_limits
FOR SELECT
USING (true);

CREATE POLICY "Anyone can update rate limits"
ON public.otp_rate_limits
FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete old rate limits"
ON public.otp_rate_limits
FOR DELETE
USING (window_start < NOW() - INTERVAL '1 minute');