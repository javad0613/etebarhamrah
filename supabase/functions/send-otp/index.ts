import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SendOTPRequest {
  phone: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

    const { phone }: SendOTPRequest = await req.json();
    console.log("Send OTP request for:", phone);

    if (!phone || !/^09\d{9}$/.test(phone)) {
      return new Response(JSON.stringify({ error: "شماره موبایل نامعتبر است" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ✅ Rate limit check
    const { data: rateLimitData } = await supabase.from("otp_rate_limits").select("*").eq("phone", phone).single();

    const now = new Date();
    if (rateLimitData) {
      const diff = (now.getTime() - new Date(rateLimitData.window_start).getTime()) / 1000;
      if (diff < 60 && rateLimitData.attempts >= 5) {
        return new Response(
          JSON.stringify({ error: "تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی صبر کنید." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      if (diff >= 60) {
        await supabase
          .from("otp_rate_limits")
          .update({ attempts: 1, window_start: now.toISOString() })
          .eq("phone", phone);
      } else {
        await supabase
          .from("otp_rate_limits")
          .update({ attempts: rateLimitData.attempts + 1 })
          .eq("phone", phone);
      }
    } else {
      await supabase.from("otp_rate_limits").insert({ phone, attempts: 1, window_start: now.toISOString() });
    }

    // ✅ تولید کد ۶ رقمی
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("Generated OTP:", otp);

    const expiresAt = new Date(now.getTime() + 2 * 60 * 1000).toISOString();

    const { error: dbError } = await supabase.from("otp_codes").insert({ phone, otp, expires_at: expiresAt });

    if (dbError) {
      console.error("Database error:", dbError);
      throw new Error("خطا در ذخیره‌سازی کد تایید");
    }

    // ✅ ارسال پیامک با فراز
    const farazApiKey = Deno.env.get("FARAZSMS_API_KEY");
    const patternCode = Deno.env.get("FARAZSMS_PATTERN_CODE");
    const originator = Deno.env.get("FARAZSMS_ORIGINATOR");

    if (!farazApiKey || !patternCode || !originator) {
      throw new Error("تنظیمات سرویس پیامک ناقص است");
    }

    const smsResponse = await fetch("https://api2.ippanel.com/api/v1/sms/pattern/send", {
      method: "POST",
      headers: {
        Authorization: `AccessKey ${farazApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pattern_code: patternCode,
        originator: originator,
        recipient: phone,
        values: { otp },
      }),
    });

    const responseText = await smsResponse.text();
    console.log("Faraz SMS raw response:", responseText);

    if (!smsResponse.ok) {
      throw new Error(`ارسال پیامک ناموفق بود (${smsResponse.status})`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "کد تایید ارسال شد",
        expiresIn: 120,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: any) {
    console.error("Error in send-otp function:", error);
    return new Response(JSON.stringify({ error: error.message || "خطا در ارسال کد تایید" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
