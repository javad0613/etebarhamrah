import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Check, ArrowRight } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { InstallmentChart } from "@/components/credit/InstallmentChart";
import creditHero from "@/assets/credit-hero.jpg";

interface CreditPlan {
  id: string;
  name: string;
  slug: string;
  credit_limit: number;
  duration_months: number;
  down_payment_percentage: number;
  fee_percentage: number;
  bank_logo?: string;
}

const Credit = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [plans, setPlans] = useState<CreditPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [amount, setAmount] = useState(50000000); // 50 million
  const [duration, setDuration] = useState(12); // 12 months
  const [loading, setLoading] = useState(false);
  const [showChart, setShowChart] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    const { data } = await supabase
      .from("credit_plans")
      .select("*")
      .eq("is_active", true)
      .order("credit_limit", { ascending: true });
    
    if (data) {
      setPlans(data);
      if (data.length > 0) {
        setSelectedPlan(data[0].id);
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const calculateInstallment = () => {
    const plan = plans.find((p) => p.id === selectedPlan);
    if (!plan) return { monthly: 0, total: 0, downPayment: 0 };

    const downPayment = (amount * plan.down_payment_percentage) / 100;
    const principal = amount - downPayment;
    const feeAmount = (principal * plan.fee_percentage) / 100;
    const total = principal + feeAmount;
    const monthly = total / duration;

    return {
      monthly,
      total: total + downPayment,
      downPayment,
    };
  };

  const handleSubmit = async () => {
    const installment = calculateInstallment();

    // Store credit data in sessionStorage so the wizard can pick it up
    const creditData = {
      plan_id: selectedPlan,
      amount,
      requested_amount: amount,
      requested_duration_months: duration,
      monthly_payment: installment.monthly,
      total_payment: installment.total,
    };
    sessionStorage.setItem("pending_credit_application", JSON.stringify(creditData));

    if (!isAuthenticated) {
      toast({ description: "لطفاً ابتدا وارد حساب کاربری خود شوید", variant: "destructive" });
      navigate("/auth");
      return;
    }

    toast({ description: "لطفاً اطلاعات و مدارک خود را تکمیل کنید." });
    navigate("/profile?tab=credit");
  };

  const installment = calculateInstallment();
  const selectedPlanData = plans.find((p) => p.id === selectedPlan);

  return (
    <div className="min-h-screen">
      <Header />
      
      <main>
        {/* Hero */}
        <section className="relative h-[300px] bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
          <div className="absolute inset-0">
            <img
              src={creditHero}
              alt="Credit"
              className="h-full w-full object-cover opacity-20"
            />
          </div>
          <div className="relative container-custom h-full flex items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                درخواست اعتبار بانکی
              </h1>
              <p className="text-lg text-primary-foreground/90">
                با همکاری بانک‌های معتبر، محصول مورد نظر خود را به صورت اقساطی خریداری کنید
              </p>
            </div>
          </div>
        </section>

        {/* Steps Indicator */}
        <section className="container-custom py-8">
          <div className="flex items-center justify-center gap-4 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    step >= s
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {step > s ? <Check className="h-5 w-5" /> : s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-16 h-0.5 ${
                      step > s ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="max-w-4xl mx-auto">
            {/* Step 1: Select Bank */}
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 text-center">
                  انتخاب بانک
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.map((plan) => (
                    <Card
                      key={plan.id}
                      className={`cursor-pointer transition-all ${
                        selectedPlan === plan.id
                          ? "ring-2 ring-primary"
                          : "hover:shadow-lg"
                      }`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                          {plan.bank_logo ? (
                            <img
                              src={plan.bank_logo}
                              alt={plan.name}
                              className="w-12 h-12 object-contain"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                              <span className="text-2xl font-bold text-primary">
                                {plan.name.substring(0, 1)}
                              </span>
                            </div>
                          )}
                          <CardTitle>{plan.name}</CardTitle>
                        </div>
                        <CardDescription>
                          سقف اعتبار: {formatPrice(plan.credit_limit)} تومان
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-success" />
                            <span>حداکثر مدت: {plan.duration_months} ماه</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-success" />
                            <span>پیش‌پرداخت: {plan.down_payment_percentage}٪</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-success" />
                            <span>نرخ سود: {plan.fee_percentage}٪</span>
                          </li>
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <div className="flex justify-center mt-8">
                  <Button size="lg" onClick={() => setStep(2)} disabled={!selectedPlan}>
                    مرحله بعد
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Amount and Duration */}
            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 text-center">
                  انتخاب مبلغ و مدت زمان
                </h2>
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div className="space-y-8">
                      {/* Amount Slider */}
                      <div>
                        <Label>مبلغ وام (تومان)</Label>
                        <div className="mt-4">
                          <Slider
                            value={[amount]}
                            onValueChange={([value]) => setAmount(value)}
                            min={10000000}
                            max={150000000}
                            step={1000000}
                            className="w-full"
                          />
                          <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                            <span>۱۰ میلیون</span>
                            <span className="text-lg font-bold text-primary">
                              {formatPrice(amount)} تومان
                            </span>
                            <span>۱۵۰ میلیون</span>
                          </div>
                        </div>
                      </div>

                      {/* Duration Slider */}
                      <div>
                        <Label>مدت بازپرداخت (ماه)</Label>
                        <div className="mt-4">
                          <Slider
                            value={[duration]}
                            onValueChange={([value]) => setDuration(value)}
                            min={3}
                            max={24}
                            step={1}
                            className="w-full"
                          />
                          <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                            <span>۳ ماه</span>
                            <span className="text-lg font-bold text-primary">
                              {duration} ماه
                            </span>
                            <span>۲۴ ماه</span>
                          </div>
                        </div>
                      </div>

                      {/* Calculation Results */}
                      <div className="bg-muted p-6 rounded-lg space-y-4">
                        <h3 className="font-semibold">جزئیات محاسبات</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">بانک انتخابی:</span>
                            <span className="font-medium">{selectedPlanData?.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">نرخ سود:</span>
                            <span className="font-medium">{selectedPlanData?.fee_percentage}٪</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">پیش‌پرداخت:</span>
                            <span className="font-medium">
                              {formatPrice(installment.downPayment)} تومان
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">تعداد اقساط:</span>
                            <span className="font-medium">{duration} ماه</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold pt-4 border-t">
                            <span>قسط ماهانه:</span>
                            <span className="text-primary">
                              {formatPrice(installment.monthly)} تومان
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">مجموع بازپرداخت:</span>
                            <span>{formatPrice(installment.total)} تومان</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Chart Toggle and Display */}
                    <div className="flex justify-center">
                      <Button
                        variant="outline"
                        onClick={() => setShowChart(!showChart)}
                      >
                        {showChart ? "مخفی کردن نمودار" : "نمایش نمودار اقساط"}
                      </Button>
                    </div>

                    {showChart && selectedPlanData && (
                      <InstallmentChart
                        amount={amount}
                        duration={duration}
                        feePercentage={selectedPlanData.fee_percentage}
                      />
                    )}

                    <div className="flex gap-4 mt-6">
                      <Button variant="outline" onClick={() => setStep(1)}>
                        <ArrowRight className="ml-2 h-4 w-4" />
                        مرحله قبل
                      </Button>
                      <Button className="flex-1" onClick={() => setStep(3)}>
                        ادامه
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 text-center">
                  تأیید و ثبت درخواست
                </h2>
                <Card>
                  <CardContent className="p-6">
                    <div className="bg-muted p-6 rounded-lg space-y-3 mb-6">
                      <div className="flex justify-between">
                        <span>بانک:</span>
                        <span className="font-semibold">{selectedPlanData?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>مبلغ وام:</span>
                        <span className="font-semibold">{formatPrice(amount)} تومان</span>
                      </div>
                      <div className="flex justify-between">
                        <span>مدت:</span>
                        <span className="font-semibold">{duration} ماه</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold pt-3 border-t">
                        <span>قسط ماهانه:</span>
                        <span className="text-primary">{formatPrice(installment.monthly)} تومان</span>
                      </div>
                    </div>

                    <p className="text-center text-muted-foreground mb-6">
                      {isAuthenticated 
                        ? "با کلیک روی دکمه زیر، درخواست اعتبار شما ثبت می‌شود و به مدیر ارسال خواهد شد."
                        : "برای ثبت درخواست، لطفاً ابتدا وارد حساب کاربری خود شوید."}
                    </p>
                    
                    <div className="flex gap-4 justify-center">
                      <Button variant="outline" onClick={() => setStep(2)}>
                        <ArrowRight className="ml-2 h-4 w-4" />
                        مرحله قبل
                      </Button>
                      <Button 
                        onClick={handleSubmit} 
                        disabled={loading}
                        className="min-w-[200px]"
                      >
                        {loading ? "در حال ثبت..." : "ثبت درخواست"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </section>

        {/* Benefits */}
        <section className="bg-muted py-16">
          <div className="container-custom">
            <h2 className="text-3xl font-bold text-center mb-12">مزایای خرید اقساطی</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">تایید سریع</h3>
                <p className="text-sm text-muted-foreground">
                  بررسی و تایید درخواست در کمتر از ۲۴ ساعت
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-success" />
                </div>
                <h3 className="font-semibold mb-2">همکاری با بانک‌های معتبر</h3>
                <p className="text-sm text-muted-foreground">
                  اعتبار از طریق بانک‌های مطرح کشور
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-semibold mb-2">اقساط منعطف</h3>
                <p className="text-sm text-muted-foreground">
                  امکان انتخاب مبلغ و مدت بازپرداخت
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Credit;