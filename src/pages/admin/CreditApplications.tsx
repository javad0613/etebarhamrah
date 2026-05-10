import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  Check,
  X,
  Eye,
  RotateCcw,
  User,
  MapPin,
  Briefcase,
  UserCheck,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import {
  formatPersianDateWithDay,
  formatPersianDateTime,
} from "@/lib/dateUtils";

interface CreditApplication {
  id: string;
  user_id: string;
  amount: number;
  requested_amount: number;
  requested_duration_months: number;
  monthly_payment: number;
  total_payment: number;
  status: string;
  submitted_at: string;
  created_at: string;
  admin_notes: string | null;
  documents: any;
  profiles: {
    full_name: string;
    phone: string;
    national_id: string;
    father_name?: string;
    birth_date?: string;
    gender?: string;
    marital_status?: string;
  };
  credit_plans: {
    name: string;
    fee_percentage: number;
  };
}

interface UserDetails {
  address?: any;
  job?: any;
  guarantor?: any;
}

const CreditApplications = () => {
  const [applications, setApplications] = useState<CreditApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<CreditApplication | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [processing, setProcessing] = useState(false);
  const [userDetails, setUserDetails] = useState<UserDetails>({});
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("credit_applications")
        .select(`
          *,
          profiles!inner(full_name, phone, national_id, father_name, birth_date, gender, marital_status),
          credit_plans!inner(name, fee_percentage)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setApplications(data || []);
    } catch (error) {
      console.error("Fetch applications error:", error);
      toast.error("خطا در بارگذاری درخواست‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (app: CreditApplication) => {
    setSelectedApp(app);
    setAdminNotes(app.admin_notes || "");
    setDetailsOpen(true);
    setLoadingDetails(true);
    setUserDetails({});

    try {
      const [addrRes, jobRes, guarRes] = await Promise.all([
        supabase
          .from("addresses")
          .select("*")
          .eq("user_id", app.user_id)
          .maybeSingle(),

        supabase
          .from("job_info")
          .select("*")
          .eq("user_id", app.user_id)
          .maybeSingle(),

        supabase
          .from("guarantors")
          .select("*")
          .eq("user_id", app.user_id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      setUserDetails({
        address: addrRes.data,
        job: jobRes.data,
        guarantor: guarRes.data,
      });
    } catch (error) {
      console.error("Fetch user details error:", error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const createInstallmentSchedule = async (app: CreditApplication) => {
    const orderNumber = `CR-${Date.now()}`;

    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: app.user_id,
        order_number: orderNumber,
        total_amount: app.total_payment,
        final_amount: app.total_payment,
        status: "pending",
        payment_method: "installment",
        is_installment: true,
      })
      .select("id")
      .single();

    if (orderError) throw orderError;
    if (!orderData?.id) throw new Error("شناسه سفارش ساخته نشد");

    const installments = Array.from(
      { length: app.requested_duration_months },
      (_, index) => {
        const dueDate = new Date();
        dueDate.setMonth(dueDate.getMonth() + index + 1);

        return {
          order_id: orderData.id,
          credit_application_id: app.id,
          installment_number: index + 1,
          amount: app.monthly_payment,
          due_date: dueDate.toISOString().split("T")[0],
          status: "pending",
        };
      }
    );

    const { error: installmentsError } = await supabase
      .from("installments")
      .insert(installments);

    if (installmentsError) throw installmentsError;
  };

  const handleApprove = async () => {
    if (!selectedApp) return;

    setProcessing(true);

    try {
      const { error: appError } = await supabase
        .from("credit_applications")
        .update({
          status: "approved",
          admin_notes: adminNotes,
          approved_at: new Date().toISOString(),
        })
        .eq("id", selectedApp.id);

      if (appError) throw appError;

      const { error: roleError } = await supabase
        .from("profiles")
        .update({ role: "credit_customer" })
        .eq("id", selectedApp.user_id);

      if (roleError) throw roleError;

      await createInstallmentSchedule(selectedApp);

      toast.success("درخواست اعتبار تایید شد و اقساط ساخته شد");
      await fetchApplications();
      setDetailsOpen(false);
    } catch (error) {
      console.error("Approve error:", error);
      toast.error("خطا در تایید درخواست یا ساخت اقساط");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedApp || !adminNotes.trim()) {
      toast.error("لطفاً دلیل رد را وارد کنید");
      return;
    }

    setProcessing(true);

    try {
      const { error } = await supabase
        .from("credit_applications")
        .update({
          status: "rejected",
          admin_notes: adminNotes,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", selectedApp.id);

      if (error) throw error;

      toast.success("درخواست رد شد");
      await fetchApplications();
      setDetailsOpen(false);
    } catch (error) {
      console.error("Reject error:", error);
      toast.error("خطا در رد درخواست");
    } finally {
      setProcessing(false);
    }
  };

  const handleReturnForEdit = async () => {
    if (!selectedApp || !adminNotes.trim()) {
      toast.error("لطفاً دلیل بازگشت را برای کاربر وارد کنید");
      return;
    }

    setProcessing(true);

    try {
      const { error } = await supabase
        .from("credit_applications")
        .update({
          status: "draft",
          admin_notes: adminNotes,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", selectedApp.id);

      if (error) throw error;

      toast.success("درخواست برای ویرایش به کاربر بازگردانده شد");
      await fetchApplications();
      setDetailsOpen(false);
    } catch (error) {
      console.error("Return for edit error:", error);
      toast.error("خطا در بازگشت درخواست");
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      draft: { label: "پیش‌نویس", className: "bg-muted text-foreground" },
      pending: { label: "در انتظار بررسی", className: "bg-yellow-500" },
      submitted: { label: "ارسال شده", className: "bg-accent" },
      under_review: { label: "در حال بررسی", className: "bg-blue-500" },
      approved: { label: "تایید شده", className: "bg-success" },
      rejected: { label: "رد شده", className: "bg-destructive" },
    };

    const statusConfig = config[status] || config.draft;

    return (
      <Badge className={statusConfig.className}>
        {statusConfig.label}
      </Badge>
    );
  };

  const formatPrice = (price?: number) => {
    return new Intl.NumberFormat("fa-IR").format(price || 0);
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    const time = formatPersianDateTime(date).split(" ")[1] || "";
    return `${formatPersianDateWithDay(date)} - ${time}`;
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">درخواست‌های اعتبار</h1>
          <p className="text-muted-foreground">
            بررسی و تایید درخواست‌های اعتبار کاربران
          </p>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام کاربر</TableHead>
                  <TableHead>شماره موبایل</TableHead>
                  <TableHead>طرح</TableHead>
                  <TableHead>مبلغ</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>تاریخ ثبت</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {applications.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-muted-foreground"
                    >
                      درخواستی یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">
                        {app.profiles.full_name}
                      </TableCell>

                      <TableCell className="font-mono">
                        {app.profiles.phone}
                      </TableCell>

                      <TableCell>{app.credit_plans.name}</TableCell>

                      <TableCell className="font-medium">
                        {formatPrice(app.amount)} تومان
                      </TableCell>

                      <TableCell>{getStatusBadge(app.status)}</TableCell>

                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(app.submitted_at || app.created_at)}
                      </TableCell>

                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(app)}
                        >
                          <Eye className="h-4 w-4 ml-2" />
                          جزئیات
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>جزئیات درخواست اعتبار</DialogTitle>
              <DialogDescription>
                بررسی کامل اطلاعات، مدارک و وضعیت درخواست کاربر
              </DialogDescription>
            </DialogHeader>

            {selectedApp && (
              <div className="space-y-6">
                <div className="rounded-lg border p-4 bg-muted/30">
                  <div className="flex items-center gap-2 mb-3 font-semibold">
                    <FileText className="h-4 w-4" />
                    خلاصه درخواست
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <InfoItem label="طرح" value={selectedApp.credit_plans.name} />
                    <InfoItem
                      label="مبلغ درخواستی"
                      value={`${formatPrice(
                        selectedApp.requested_amount || selectedApp.amount
                      )} تومان`}
                    />
                    <InfoItem
                      label="مدت"
                      value={`${selectedApp.requested_duration_months} ماه`}
                    />
                    <InfoItem
                      label="قسط ماهانه"
                      value={`${formatPrice(selectedApp.monthly_payment)} تومان`}
                    />
                    <InfoItem
                      label="مجموع بازپرداخت"
                      value={`${formatPrice(selectedApp.total_payment)} تومان`}
                    />
                    <div>
                      <Label className="text-xs">وضعیت</Label>
                      <div className="mt-1">{getStatusBadge(selectedApp.status)}</div>
                    </div>
                    <InfoItem
                      label="تاریخ ثبت"
                      value={formatDate(selectedApp.submitted_at || selectedApp.created_at)}
                    />
                  </div>
                </div>

                {loadingDetails ? (
                  <div className="flex justify-center py-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                ) : (
                  <>
                    <Section title="مرحله ۱: اطلاعات شخصی" icon={<User className="h-4 w-4" />}>
                      <InfoItem label="نام و نام خانوادگی" value={selectedApp.profiles.full_name || "—"} />
                      <InfoItem label="کد ملی" value={selectedApp.profiles.national_id || "—"} />
                      <InfoItem label="شماره موبایل" value={selectedApp.profiles.phone || "—"} />
                      <InfoItem label="نام پدر" value={selectedApp.profiles.father_name || "—"} />
                      <InfoItem label="تاریخ تولد" value={selectedApp.profiles.birth_date || "—"} />
                      <InfoItem label="جنسیت" value={selectedApp.profiles.gender || "—"} />
                    </Section>

                    <Section title="مرحله ۲: آدرس" icon={<MapPin className="h-4 w-4" />}>
                      {userDetails.address ? (
                        <>
                          <InfoItem label="استان" value={userDetails.address.province || "—"} />
                          <InfoItem label="شهر" value={userDetails.address.city || "—"} />
                          <InfoItem label="کد پستی" value={userDetails.address.postal_code || "—"} />
                          <div className="col-span-2 md:col-span-3">
                            <InfoItem label="آدرس کامل" value={userDetails.address.full_address || "—"} />
                          </div>
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground">ثبت نشده</p>
                      )}
                    </Section>

                    <Section title="مرحله ۳: اطلاعات شغلی" icon={<Briefcase className="h-4 w-4" />}>
                      {userDetails.job ? (
                        <>
                          <InfoItem label="عنوان شغل" value={userDetails.job.title || "—"} />
                          <InfoItem label="نام شرکت" value={userDetails.job.company_name || "—"} />
                          <InfoItem
                            label="درآمد ماهانه"
                            value={
                              userDetails.job.monthly_income
                                ? `${formatPrice(userDetails.job.monthly_income)} تومان`
                                : "—"
                            }
                          />
                          <InfoItem label="تلفن محل کار" value={userDetails.job.work_phone || "—"} />
                          <InfoItem label="کد پستی محل کار" value={userDetails.job.work_postal_code || "—"} />
                          <InfoItem label="حوزه فعالیت" value={userDetails.job.field || "—"} />
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground">ثبت نشده</p>
                      )}
                    </Section>

                    <Section title="مرحله ۴: ضامن" icon={<UserCheck className="h-4 w-4" />}>
                      {userDetails.guarantor ? (
                        <>
                          <InfoItem label="نام ضامن" value={userDetails.guarantor.full_name || "—"} />
                          <InfoItem label="شماره تماس" value={userDetails.guarantor.phone || "—"} />
                          <InfoItem label="نسبت" value={userDetails.guarantor.relationship || "—"} />
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground">ثبت نشده</p>
                      )}
                    </Section>
                  </>
                )}

                <div className="rounded-lg border p-4">
                  <div className="flex items-center gap-2 mb-3 font-semibold text-primary">
                    <FileText className="h-4 w-4" />
                    مرحله ۵: مدارک ارسالی
                  </div>

                  {selectedApp.documents &&
                  Object.keys(selectedApp.documents).length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(selectedApp.documents).map(
                        ([key, doc]: [string, any]) => {
                          if (!doc?.url) return null;

                          const labels: Record<string, string> = {
                            national_id: "کارت ملی",
                            salary_slip: "فیش حقوقی",
                            bank_statement: "گردش حساب",
                            other: "سایر مدارک",
                          };

                          return (
                            <div key={key} className="border rounded-lg p-3">
                              <p className="text-sm font-medium mb-2">
                                {labels[key] || key}
                              </p>

                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={async () => {
                                  const { data: signed, error } =
                                    await supabase.storage
                                      .from("credit-documents")
                                      .createSignedUrl(doc.url, 120);

                                  if (signed?.signedUrl) {
                                    window.open(signed.signedUrl, "_blank");
                                  } else {
                                    toast.error(
                                      `خطا در دسترسی به فایل: ${
                                        error?.message || "unknown"
                                      }`
                                    );
                                  }
                                }}
                              >
                                <Eye className="h-4 w-4 ml-2" />
                                مشاهده فایل
                              </Button>
                            </div>
                          );
                        }
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      مدرکی آپلود نشده
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>یادداشت ادمین</Label>
                  <Textarea
                    placeholder="دلیل تایید یا رد را بنویسید..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={4}
                  />
                </div>

                {["submitted", "under_review", "pending"].includes(
                  selectedApp.status
                ) ? (
                  <div className="flex justify-end gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={() => setDetailsOpen(false)}
                      disabled={processing}
                    >
                      بستن
                    </Button>

                    <Button
                      variant="secondary"
                      onClick={handleReturnForEdit}
                      disabled={processing}
                    >
                      <RotateCcw className="h-4 w-4 ml-2" />
                      بازگشت برای ویرایش
                    </Button>

                    <Button
                      variant="destructive"
                      onClick={handleReject}
                      disabled={processing}
                    >
                      <X className="h-4 w-4 ml-2" />
                      رد درخواست
                    </Button>

                    <Button
                      className="bg-success hover:bg-success/90"
                      onClick={handleApprove}
                      disabled={processing}
                    >
                      <Check className="h-4 w-4 ml-2" />
                      {processing ? "در حال تایید..." : "تایید درخواست"}
                    </Button>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setDetailsOpen(false)}
                    >
                      بستن
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div>
    <Label className="text-xs">{label}</Label>
    <p className="font-medium">{value}</p>
  </div>
);

const Section = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="rounded-lg border p-4">
    <div className="flex items-center gap-2 mb-3 font-semibold text-primary">
      {icon}
      {title}
    </div>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
      {children}
    </div>
  </div>
);

export default CreditApplications;