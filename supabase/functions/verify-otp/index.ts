import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VerifyOTPRequest {
  phone: string;
  otp: string;
  full_name?: string;
  referral_code?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { phone, otp, full_name, referral_code }: VerifyOTPRequest = await req.json();
    console.log('Verify OTP request for phone:', phone);

    // Validate inputs
    if (!phone || !/^09\d{9}$/.test(phone)) {
      return new Response(
        JSON.stringify({ error: 'شماره موبایل نامعتبر است' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!otp || !/^\d{6}$/.test(otp)) {
      return new Response(
        JSON.stringify({ error: 'کد تأیید نامعتبر است' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get OTP from database
    const { data: otpData, error: fetchError } = await supabaseClient
      .from('otp_codes')
      .select('*')
      .eq('phone', phone)
      .eq('verified', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError) {
      console.error('Database fetch error:', fetchError);
      throw new Error('خطا در بررسی کد تأیید');
    }

    if (!otpData) {
      return new Response(
        JSON.stringify({ error: 'کد تأیید یافت نشد یا منقضی شده است' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if OTP is expired
    const now = new Date();
    const expiresAt = new Date(otpData.expires_at);

    if (now > expiresAt) {
      // Delete expired OTP
      await supabaseClient
        .from('otp_codes')
        .delete()
        .eq('id', otpData.id);

      return new Response(
        JSON.stringify({ error: 'کد تأیید منقضی شده است' }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check attempts (max 3 attempts)
    if (otpData.attempts >= 3) {
      await supabaseClient
        .from('otp_codes')
        .delete()
        .eq('id', otpData.id);

      return new Response(
        JSON.stringify({ error: 'تعداد تلاش‌های شما به حد مجاز رسیده است. لطفاً کد جدید درخواست کنید' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify OTP
    if (otpData.otp !== otp) {
      // Increment attempts
      await supabaseClient
        .from('otp_codes')
        .update({ attempts: otpData.attempts + 1 })
        .eq('id', otpData.id);

      const remainingAttempts = 3 - (otpData.attempts + 1);
      return new Response(
        JSON.stringify({ 
          error: `کد تأیید اشتباه است. ${remainingAttempts} تلاش باقی‌مانده` 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // OTP is correct - mark as verified
    await supabaseClient
      .from('otp_codes')
      .update({ verified: true })
      .eq('id', otpData.id);

    // Check if user exists
    const { data: profileData } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('phone', phone)
      .maybeSingle();

    let userId = profileData?.id;
    let isNewUser = !profileData;

    // If user doesn't exist, create one
    if (!profileData) {
      // Prepare user metadata
      const userMetadata: any = {
        phone: phone,
      };

      if (full_name) {
        userMetadata.full_name = full_name;
      }

      if (referral_code) {
        userMetadata.referral_code = referral_code;
      }

      // Create user in auth.users
      const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
        phone: phone,
        phone_confirm: true,
        user_metadata: userMetadata,
      });

      if (authError) {
        console.error('Auth user creation error:', authError);
        throw new Error('خطا در ایجاد کاربر');
      }

      userId = authData.user.id;
      console.log('New user created with ID:', userId, 'with referral code:', referral_code);
    }

    // Generate session token
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.admin.generateLink({
      type: 'magiclink',
      email: `${phone}@temp.local`, // Temporary email for phone-only auth
    });

    if (sessionError) {
      console.error('Session generation error:', sessionError);
      throw new Error('خطا در ایجاد نشست کاربری');
    }

    // Clean up OTP records for this phone
    await supabaseClient
      .from('otp_codes')
      .delete()
      .eq('phone', phone);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'کد تأیید صحیح است',
        userId: userId,
        isNewUser: isNewUser,
        session: sessionData,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error in verify-otp function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'خطا در تأیید کد' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
