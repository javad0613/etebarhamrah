import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, CreditCard, TrendingUp, Calendar, CheckCircle } from "lucide-react";

interface CreditPlan {
  id: string;
  name: string;
  duration_months: number;
  fee_percentage: number;
  down_payment_percentage: number;
}

const CreditCalculator = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<CreditPlan[]>([]);
  const [totalAmount, setTotalAmount] = useState("50000000");
  const [downPayment, setDownPayment] = useState("10000000");
  const [selectedPlan, setSelectedPlan] = useState<CreditPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCreditPlans();
  }, []);

  const fetchCreditPlans = async () => {
    try {
      const { data } = await supabase
        .from("credit_plans")
        .select("*")
        .eq("is_active", true)
        .order("duration_months", { ascending: true });

      if (data) {
        setPlans(data);
        if (data.length > 0) {
          setSelectedPlan(data[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching credit plans:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const calculateInstallment = () => {
    if (!selectedPlan) return { loanAmount: 0, monthlyPayment: 0, totalPayment: 0 };

    const total = parseFloat(totalAmount) || 0;
    const down = parseFloat(downPayment) || 0;
    const loanAmount = total - down;
    const feeRate = selectedPlan.fee_percentage / 100;
    const months = selectedPlan.duration_months;

    const totalWithFee = loanAmount * (1 + feeRate);
    const monthlyPayment = totalWithFee / months;

    return {
      loanAmount,
      monthlyPayment: Math.ceil(monthlyPayment),
      totalPayment: Math.ceil(totalWithFee + down),
    };
  };

  const result = calculateInstallment();

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container-custom py-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                <Calculator className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">محاسبه‌گر اقساط</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              مبلغ قسط ماهانه خود را محاسبه کنید و بهترین طرح اعتباری را انتخاب کنید
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Calculator Form */}
            <Card>
              <CardHeader>
                <CardTitle>اطلاعات محاسبه</CardTitle>
                <CardDescription>مشخصات خرید خود را وارد کنید</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Total Amount */}
                <div className="space-y-2">
                  <Label htmlFor="total-amount">مبلغ کل خرید (تومان)</Label>
                  <Input
                    id="total-amount"
                    type="number"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    placeholder="۵۰,۰۰۰,۰۰۰"
                  />
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(parseFloat(totalAmount) || 0)} تومان
                  </p>
                </div>

                {/* Down Payment */}
                <div className="space-y-2">
                  <Label htmlFor="down-payment">پیش‌پرداخت (تومان - اختیاری)</Label>
                  <Input
                    id="down-payment"
                    type="number"
                    value={downPayment}
                    onChange={(e) => setDownPayment(e.target.value)}
                    placeholder="۱۰,۰۰۰,۰۰۰"
                  />
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(parseFloat(downPayment) || 0)} تومان
                  </p>
                </div>

                {/* Credit Plan Selection */}
                <div className="space-y-2">
                  <Label>طرح اعتباری</Label>
                  <Select
                    value={selectedPlan?.id}
                    onValueChange={(value) => {
                      const plan = plans.find((p) => p.id === value);
                      if (plan) setSelectedPlan(plan);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب طرح" />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {plan.name} - {plan.duration_months} ماهه (کارمزد {plan.fee_percentage}٪)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedPlan && (
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>مدت زمان:</span>
                      <span className="font-medium">{selectedPlan.duration_months} ماه</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>نرخ کارمزد:</span>
                      <span className="font-medium">{selectedPlan.fee_percentage}٪</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>پیش‌پرداخت حداقل:</span>
                      <span className="font-medium">{selectedPlan.down_payment_percentage}٪</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Results */}
            <div className="space-y-6">
              <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
                <CardHeader>
                  <CardTitle>نتیجه محاسبه</CardTitle>
                  <CardDescription>خلاصه طرح اقساطی شما</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-background rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <span className="text-sm text-muted-foreground">مبلغ تسهیلات</span>
                    </div>
                    <p className="text-2xl font-bold">{formatPrice(result.loanAmount)} تومان</p>
                  </div>

                  <div className="p-4 bg-background rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="h-5 w-5 text-accent" />
                      <span className="text-sm text-muted-foreground">مبلغ هر قسط</span>
                    </div>
                    <p className="text-2xl font-bold text-accent">
                      {formatPrice(result.monthlyPayment)} تومان
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedPlan?.duration_months} قسط ماهانه
                    </p>
                  </div>

                  <div className="p-4 bg-background rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <TrendingUp className="h-5 w-5 text-success" />
                      <span className="text-sm text-muted-foreground">جمع کل بازپرداخت</span>
                    </div>
                    <p className="text-2xl font-bold text-success">
                      {formatPrice(result.totalPayment)} تومان
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Button 
                className="w-full" 
                size="lg"
                onClick={() => navigate("/profile?tab=credit")}
              >
                <CreditCard className="h-5 w-5 ml-2" />
                ثبت درخواست اعتبار با این طرح
              </Button>

              <div className="p-4 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">
                  ⚠️ توجه: محاسبات انجام شده تقریبی است و مبالغ نهایی پس از بررسی اعتبار شما توسط کارشناسان ما تعیین خواهد شد.
                </p>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">بدون ضامن</h3>
                  <p className="text-sm text-muted-foreground">
                    خرید اقساطی بدون نیاز به معرفی ضامن
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-semibold mb-2">نرخ کارمزد مناسب</h3>
                  <p className="text-sm text-muted-foreground">
                    کمترین نرخ کارمزد در بازار
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="h-6 w-6 text-success" />
                  </div>
                  <h3 className="font-semibold mb-2">تا ۱۲ ماه اقساط</h3>
                  <p className="text-sm text-muted-foreground">
                    امکان پرداخت تا ۱۲ قسط ماهانه
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreditCalculator;
