-- Fix referral system

-- 1. Update handle_new_user to handle referral codes
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  referrer_user_id UUID;
  ref_code TEXT;
BEGIN
  -- Get referral code from metadata
  ref_code := NEW.raw_user_meta_data->>'referral_code';
  
  -- Find referrer if code exists
  IF ref_code IS NOT NULL AND ref_code != '' THEN
    SELECT id INTO referrer_user_id
    FROM public.profiles
    WHERE referral_code = ref_code
    LIMIT 1;
  END IF;

  -- Insert into profiles
  INSERT INTO public.profiles (id, full_name, phone, referral_code, referred_by)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', NEW.phone),
    public.generate_referral_code(),
    referrer_user_id
  );
  
  -- Add default customer role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer');
  
  -- Create referral record if referrer exists
  IF referrer_user_id IS NOT NULL THEN
    INSERT INTO public.referrals (referrer_id, referred_id, referral_code)
    VALUES (referrer_user_id, NEW.id, ref_code);
  END IF;
  
  RETURN NEW;
END;
$function$;

-- 2. Update profiles RLS to prevent users from changing referred_by
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;

CREATE POLICY "Users can update their own profile"
ON profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id 
  AND referred_by IS NOT DISTINCT FROM (SELECT referred_by FROM profiles WHERE id = auth.uid())
);

-- 3. Add function to update referral stats when referred user makes purchase
CREATE OR REPLACE FUNCTION public.update_referral_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  referrer UUID;
  commission_rate NUMERIC := 0.05; -- 5% commission
  commission_amount NUMERIC;
BEGIN
  -- Only process completed orders
  IF NEW.status = 'delivered' AND (OLD.status IS NULL OR OLD.status != 'delivered') THEN
    -- Get referrer for this user
    SELECT referred_by INTO referrer
    FROM public.profiles
    WHERE id = NEW.user_id;
    
    IF referrer IS NOT NULL THEN
      -- Calculate commission
      commission_amount := NEW.final_amount * commission_rate;
      
      -- Update referral record
      UPDATE public.referrals
      SET 
        commission_earned = commission_earned + commission_amount,
        total_purchases_amount = total_purchases_amount + NEW.final_amount,
        first_purchase_date = COALESCE(first_purchase_date, NOW())
      WHERE referred_id = NEW.user_id
        AND referrer_id = referrer;
      
      -- Update referrer earnings and points
      UPDATE public.profiles
      SET 
        earnings = earnings + commission_amount,
        points = points + FLOOR(commission_amount / 1000)::INTEGER
      WHERE id = referrer;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- 4. Create trigger for updating referral stats
DROP TRIGGER IF EXISTS update_referral_stats_trigger ON orders;

CREATE TRIGGER update_referral_stats_trigger
AFTER INSERT OR UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION public.update_referral_stats();