import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Smartphone, Phone, ArrowRight } from "lucide-react";

const OTPAuth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [referralCode, setReferralCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSignupMode, setIsSignupMode] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/profile");
      }
    };
    checkAuth();
    
    // Check for referral code in URL
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    if (refCode) {
      setReferralCode(refCode.toUpperCase());
    }
    if (params.get('mode') === 'signup') {
      setIsSignupMode(true);
    }
  }, [navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!/^09\d{9}$/.test(phone)) {
      toast.error("شماره موبایل نامعتبر است", {
        style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" }
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: { phone },
      });

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success(data.message || "کد تأیید ارسال شد", {
        style: { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }
      });
      setOtpSent(true);
      setCountdown(120); // 2 minutes countdown
    } catch (error: any) {
      toast.error(error.message || "خطا در ارسال کد تأیید", {
        style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.error("کد تأیید باید ۶ رقم باشد", {
        style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" }
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('verify-otp', {
        body: { 
          phone, 
          otp,
          full_name: fullName || undefined,
          referral_code: referralCode || undefined
        },
      });

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success(data.message || "ورود موفقیت‌آمیز بود", {
        style: { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }
      });

      // Sign in with the session
      if (data.session) {
        const { error: signInError } = await supabase.auth.setSession({
          access_token: data.session.properties.access_token,
          refresh_token: data.session.properties.refresh_token,
        });

        if (signInError) {
          throw signInError;
        }
      }

      navigate("/profile");
    } catch (error: any) {
      toast.error(error.message || "خطا در تأیید کد", {
        style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = () => {
    setOtpSent(false);
    setOtp("");
    setCountdown(0);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Smartphone className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl">
            {isSignupMode ? "ثبت‌نام با پیامک" : "ورود با پیامک"}
          </CardTitle>
          <CardDescription>
            {otpSent 
              ? "کد ارسال شده به شماره موبایل خود را وارد کنید"
              : isSignupMode
                ? "برای ساخت حساب جدید، شماره موبایل خود را وارد کنید"
                : "شماره موبایل خود را وارد کنید"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!otpSent ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              {isSignupMode && (
                <div className="space-y-2">
                  <Label htmlFor="full-name-pre">نام و نام خانوادگی</Label>
                  <Input
                    id="full-name-pre"
                    type="text"
                    placeholder="نام کامل"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="phone">شماره موبایل</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="09123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pr-10"
                    required
                    maxLength={11}
                    dir="ltr"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  کد تأیید به این شماره ارسال می‌شود
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "در حال ارسال..." : isSignupMode ? "ارسال کد ثبت‌نام" : "ارسال کد تأیید"}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                <button
                  type="button"
                  onClick={() => setIsSignupMode(!isSignupMode)}
                  className="text-primary hover:underline"
                >
                  {isSignupMode ? "حساب دارم - ورود با پیامک" : "حساب ندارم - ثبت‌نام با پیامک"}
                </button>
                <span className="mx-2">|</span>
                <Link to="/auth" className="text-primary hover:underline">
                  ورود با ایمیل
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              {isSignupMode && (
                <>
                  {!fullName && (
                    <div className="space-y-2">
                      <Label htmlFor="full-name">نام و نام خانوادگی</Label>
                      <Input
                        id="full-name"
                        type="text"
                        placeholder="نام کامل"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="referral-code">کد معرف (اختیاری)</Label>
                    <Input
                      id="referral-code"
                      type="text"
                      placeholder="REF123456"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    />
                    <p className="text-xs text-muted-foreground">
                      اگر کد دعوت دارید، وارد کنید
                    </p>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="otp">کد تأیید</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="۱۲۳۴۵۶"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-2xl tracking-widest"
                  required
                  maxLength={6}
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground text-center">
                  کد ۶ رقمی ارسال شده به {phone} را وارد کنید
                </p>
              </div>

              {countdown > 0 && (
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">
                    زمان باقی‌مانده: {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
                  </p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "در حال تأیید..." : "تأیید کد"}
              </Button>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-primary hover:underline"
                  disabled={countdown > 0}
                >
                  {countdown > 0 ? `ارسال مجدد (${countdown}ثانیه)` : 'ارسال مجدد کد'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setPhone("");
                    setOtp("");
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ArrowRight className="h-4 w-4 inline ml-1" />
                  تغییر شماره
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>با ادامه، شما 
              <a href="/terms" className="text-primary hover:underline mx-1">
                قوانین و مقررات
              </a>
              را می‌پذیرید
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OTPAuth;
