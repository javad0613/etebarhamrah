import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { creditWizardStep1Schema, creditWizardStep2Schema, creditWizardStep3Schema, creditWizardStep4Schema } from "@/lib/validations";
import { ZodError } from "zod";
import { PersianDatePicker } from "@/components/ui/persian-date-picker";
import { iranProvinces, iranCities } from "@/data/iranCities";
import { DocumentUpload } from "@/components/credit/DocumentUpload";

interface PendingCreditData {
  plan_id: string;
  amount: number;
  requested_amount: number;
  requested_duration_months: number;
  monthly_payment: number;
  total_payment: number;
}

export const CreditWizard = () => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [creditData, setCreditData] = useState<PendingCreditData | null>(null);
  const [formData, setFormData] = useState({
    full_name: "", national_id: "", birth_date: "", father_name: "",
    province: "", city: "", postal_code: "", full_address: "",
    job_title: "", company_name: "", monthly_income: "",
    guarantor_name: "", guarantor_phone: "", guarantor_relation: "",
  });
  const [documents, setDocuments] = useState<any>({});

  useEffect(() => {
    // Load pending credit application data
    const stored = sessionStorage.getItem("pending_credit_application");
    if (stored) {
      try { setCreditData(JSON.parse(stored)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user?.id).single();
    const { data: address } = await supabase.from("addresses").select("*").eq("user_id", user?.id).maybeSingle();
    const { data: job } = await supabase.from("job_info").select("*").eq("user_id", user?.id).maybeSingle();
    
    setFormData(prev => ({
      ...prev,
      full_name: profile?.full_name || "",
      national_id: profile?.national_id || "",
      province: address?.province || "",
      city: address?.city || "",
      postal_code: address?.postal_code || "",
      full_address: address?.full_address || "",
      job_title: job?.title || "",
      company_name: job?.company_name || "",
      monthly_income: job?.monthly_income?.toString() || "",
    }));
  };

  const handleSave = async () => {
    try {
      if (step === 1) {
        const validatedData = creditWizardStep1Schema.parse({
          full_name: formData.full_name, national_id: formData.national_id,
          father_name: formData.father_name, birth_date: formData.birth_date,
        });
        await supabase.from("profiles").update({
          full_name: validatedData.full_name, national_id: validatedData.national_id,
          father_name: validatedData.father_name, birth_date: validatedData.birth_date,
        }).eq("id", user?.id);
      } else if (step === 2) {
        const validatedData = creditWizardStep2Schema.parse({
          province: formData.province, city: formData.city,
          postal_code: formData.postal_code, full_address: formData.full_address,
        });
        await supabase.from("addresses").upsert({
          user_id: user?.id, province: validatedData.province, city: validatedData.city,
          postal_code: validatedData.postal_code, full_address: validatedData.full_address, is_default: true,
        });
      } else if (step === 3) {
        const validatedData = creditWizardStep3Schema.parse({
          job_title: formData.job_title, company_name: formData.company_name,
          monthly_income: formData.monthly_income,
        });
        await supabase.from("job_info").upsert({
          user_id: user?.id, title: validatedData.job_title,
          company_name: validatedData.company_name, monthly_income: parseFloat(validatedData.monthly_income),
        });
      } else if (step === 4) {
        const validatedData = creditWizardStep4Schema.parse({
          guarantor_name: formData.guarantor_name, guarantor_phone: formData.guarantor_phone,
          guarantor_relation: formData.guarantor_relation,
        });
        await supabase.from("guarantors").insert({
          user_id: user?.id, full_name: validatedData.guarantor_name,
          phone: validatedData.guarantor_phone, relationship: validatedData.guarantor_relation,
        });
      } else if (step === 5) {
        if (!documents?.national_id || !documents?.salary_slip) {
          toast({ description: "آپلود تصویر کارت ملی و فیش حقوقی الزامی است", variant: "destructive" });
          return;
        }

        if (!creditData) {
          toast({ description: "اطلاعات درخواست اعتبار یافت نشد. لطفاً دوباره از صفحه اعتبار اقدام کنید.", variant: "destructive" });
          return;
        }

        // Now submit the credit application to DB
        setSubmitting(true);
        const { error } = await supabase.from("credit_applications").insert([{
          user_id: user?.id,
          plan_id: creditData.plan_id,
          amount: creditData.amount,
          requested_amount: creditData.requested_amount,
          requested_duration_months: creditData.requested_duration_months,
          monthly_payment: creditData.monthly_payment,
          total_payment: creditData.total_payment,
          status: "submitted",
          documents: documents,
          submitted_at: new Date().toISOString(),
        }]);

        if (error) throw error;

        sessionStorage.removeItem("pending_credit_application");
        toast({ description: "درخواست اعتبار شما با موفقیت ثبت شد و در انتظار بررسی است." });
        setSubmitting(false);
        return;
      }
      
      toast({ description: "اطلاعات ذخیره شد" });
      if (step < 5) setStep(step + 1);
    } catch (error: any) {
      setSubmitting(false);
      if (error instanceof ZodError) {
        error.issues.forEach((issue) => {
          toast({ description: issue.message, variant: "destructive" });
        });
      } else if (error?.message) {
        console.error("Credit wizard error:", error);
        toast({ description: `خطا در ذخیره اطلاعات: ${error.message}`, variant: "destructive" });
      } else {
        toast({ description: "خطا در ذخیره اطلاعات", variant: "destructive" });
      }
    }
  };

  if (!creditData) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            برای شروع فرآیند درخواست اعتبار، ابتدا از صفحه اعتبار بانک و مبلغ مورد نظر خود را انتخاب کنید.
          </p>
          <Button onClick={() => window.location.href = "/credit"}>رفتن به صفحه اعتبار</Button>
        </CardContent>
      </Card>
    );
  }

  const stepLabels = ["اطلاعات شخصی", "آدرس", "اطلاعات شغلی", "ضامن", "مدارک"];

  return (
    <Card>
      <CardHeader>
        <CardTitle>تکمیل درخواست اعتبار</CardTitle>
        <CardDescription>مرحله {step} از 5 — {stepLabels[step - 1]}</CardDescription>
        <Progress value={(step / 5) * 100} />
      </CardHeader>
      <CardContent className="space-y-4">
         {step === 1 && (
  <>
    <div className="space-y-2">
      <Label>نام و نام خانوادگی *</Label>
      <Input
        value={formData.full_name}
        onChange={(e) =>
          setFormData({ ...formData, full_name: e.target.value })
        }
      />
    </div>

    <div className="space-y-2">
      <Label>کد ملی *</Label>
      <Input
        value={formData.national_id}
        onChange={(e) =>
          setFormData({ ...formData, national_id: e.target.value })
        }
      />
    </div>

    <div className="space-y-2">
      <Label>نام پدر *</Label>
      <Input
        value={formData.father_name}
        onChange={(e) =>
          setFormData({ ...formData, father_name: e.target.value })
        }
      />
    </div>

    <PersianDatePicker
      label="تاریخ تولد *"
      value={formData.birth_date}
      onChange={(date) =>
        setFormData({ ...formData, birth_date: date })
      }
      placeholder="تاریخ تولد خود را انتخاب کنید"
    />
  </>
)}
        {step === 2 && (
          <>
            <div className="space-y-2">
              <Label>استان *</Label>
              <Select value={formData.province} onValueChange={(value) => setFormData({...formData, province: value, city: ""})}>
                <SelectTrigger><SelectValue placeholder="استان خود را انتخاب کنید" /></SelectTrigger>
                <SelectContent>
                  {iranProvinces.map((province) => (
                    <SelectItem key={province.value} value={province.value}>{province.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>شهر *</Label>
              <Select value={formData.city} onValueChange={(value) => setFormData({...formData, city: value})} disabled={!formData.province}>
                <SelectTrigger><SelectValue placeholder={formData.province ? "شهر خود را انتخاب کنید" : "ابتدا استان را انتخاب کنید"} /></SelectTrigger>
                <SelectContent>
                  {formData.province && iranCities[formData.province]?.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>کد پستی *</Label>
              <Input value={formData.postal_code} onChange={(e) => setFormData({...formData, postal_code: e.target.value})} placeholder="کد پستی ۱۰ رقمی" />
            </div>
            <div className="space-y-2">
              <Label>آدرس کامل *</Label>
              <Input value={formData.full_address} onChange={(e) => setFormData({...formData, full_address: e.target.value})} placeholder="آدرس کامل خود را وارد کنید" />
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="space-y-2">
              <Label>عنوان شغلی *</Label>
              <Input value={formData.job_title} onChange={(e) => setFormData({...formData, job_title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>نام شرکت *</Label>
              <Input value={formData.company_name} onChange={(e) => setFormData({...formData, company_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>درآمد ماهانه (تومان) *</Label>
              <Input type="number" value={formData.monthly_income} onChange={(e) => setFormData({...formData, monthly_income: e.target.value})} />
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <div className="space-y-2">
              <Label>نام ضامن *</Label>
              <Input value={formData.guarantor_name} onChange={(e) => setFormData({...formData, guarantor_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>موبایل ضامن *</Label>
              <Input value={formData.guarantor_phone} onChange={(e) => setFormData({...formData, guarantor_phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>نسبت با ضامن *</Label>
              <Input value={formData.guarantor_relation} onChange={(e) => setFormData({...formData, guarantor_relation: e.target.value})} />
            </div>
          </>
        )}
        {step === 5 && user && (
          <DocumentUpload 
            userId={user.id}
            onDocumentsChange={setDocuments}
            existingDocuments={documents}
          />
        )}
        <div className="flex gap-2">
          {step > 1 && <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>قبلی</Button>}
          <Button type="button" onClick={handleSave} disabled={submitting}>
            {step === 5 ? (submitting ? "در حال ثبت..." : "ثبت نهایی درخواست") : "بعدی"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
