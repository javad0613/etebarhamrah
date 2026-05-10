
-- 1) Lock down otp_codes (edge functions use service role which bypasses RLS)
DROP POLICY IF EXISTS "Anyone can select their own OTP" ON public.otp_codes;
DROP POLICY IF EXISTS "Anyone can insert OTP codes" ON public.otp_codes;
DROP POLICY IF EXISTS "Anyone can update their own OTP" ON public.otp_codes;
DROP POLICY IF EXISTS "Anyone can delete expired OTP" ON public.otp_codes;
CREATE POLICY "Deny all client access to otp_codes"
ON public.otp_codes FOR ALL TO authenticated, anon
USING (false) WITH CHECK (false);

-- 2) Lock down otp_rate_limits similarly
DROP POLICY IF EXISTS "Anyone can select rate limits" ON public.otp_rate_limits;
DROP POLICY IF EXISTS "Anyone can insert rate limits" ON public.otp_rate_limits;
DROP POLICY IF EXISTS "Anyone can update rate limits" ON public.otp_rate_limits;
DROP POLICY IF EXISTS "Anyone can delete old rate limits" ON public.otp_rate_limits;
CREATE POLICY "Deny all client access to otp_rate_limits"
ON public.otp_rate_limits FOR ALL TO authenticated, anon
USING (false) WITH CHECK (false);

-- 3) Restrict notifications INSERT to admins only
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "Admins can insert notifications"
ON public.notifications FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

-- 4) order_items INSERT policy for the order owner
CREATE POLICY "Users can insert items for their own orders"
ON public.order_items FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
  )
);

-- 5) Prevent users from changing their role / admin-managed fields on profiles
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id
  AND role IS NOT DISTINCT FROM (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  AND referred_by IS NOT DISTINCT FROM (SELECT p.referred_by FROM public.profiles p WHERE p.id = auth.uid())
  AND earnings IS NOT DISTINCT FROM (SELECT p.earnings FROM public.profiles p WHERE p.id = auth.uid())
  AND points IS NOT DISTINCT FROM (SELECT p.points FROM public.profiles p WHERE p.id = auth.uid())
);

-- 6) Realtime hardening
-- Remove credit_applications from realtime (no client uses it; admin reads via REST)
ALTER PUBLICATION supabase_realtime DROP TABLE public.credit_applications;

-- Add RLS on realtime.messages so only admins can subscribe to notification topics
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can receive realtime messages" ON realtime.messages;
CREATE POLICY "Admins can receive realtime messages"
ON realtime.messages FOR SELECT TO authenticated
USING (public.is_admin());
