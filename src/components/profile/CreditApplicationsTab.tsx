import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Clock, CheckCircle, XCircle } from "lucide-react";
import { formatPersianDateWithDay } from "@/lib/dateUtils";

interface CreditApplication {
  id: string;
  plan_id: string;
  amount: number;
  requested_amount: number;
  requested_duration_months: number;
  monthly_payment: number;
  total_payment: number;
  status: string;
  created_at: string;
  approved_at: string | null;
  credit_plans: {
    name: string;
    fee_percentage: number;
  };
}

export const CreditApplicationsTab = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<CreditApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchApplications();
  }, [user]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("credit_applications")
        .select(`
          *,
          credit_plans (
            name,
            fee_percentage
          )
        `)
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error("Error fetching credit applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      draft: { label: "پیش‌نویس", variant: "secondary" },
      pending: { label: "در انتظار تأیید", variant: "default" },
      submitted: { label: "ارسال شده", variant: "default" },
      under_review: { label: "در حال بررسی", variant: "default" },
      approved: { label: "تأیید شده", variant: "outline" },
      rejected: { label: "رد شده", variant: "destructive" },
    };

    const statusInfo = statusMap[status] || { label: status, variant: "default" };
    
    return (
      <Badge variant={statusInfo.variant}>
        {statusInfo.label}
      </Badge>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-success" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-destructive" />;
      case "pending":
      case "submitted":
      case "under_review":
        return <Clock className="h-5 w-5 text-warning" />;
      default:
        return <CreditCard className="h-5 w-5 text-muted-foreground" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">هنوز درخواست اعتباری ثبت نشده</h3>
            <p className="text-muted-foreground">
              برای دریافت اعتبار، از صفحه اعتبار درخواست خود را ثبت کنید
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((app) => (
        <Card key={app.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon(app.status)}
                <div>
                  <CardTitle className="text-lg">{app.credit_plans?.name || "طرح نامشخص"}</CardTitle>
                  <CardDescription>
                    ثبت شده در {formatPersianDateWithDay(app.created_at)}
                  </CardDescription>
                </div>
              </div>
              {getStatusBadge(app.status)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">مبلغ درخواستی</p>
                <p className="font-semibold">{formatPrice(app.requested_amount || app.amount)} تومان</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">مدت</p>
                <p className="font-semibold">{app.requested_duration_months} ماه</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">قسط ماهانه</p>
                <p className="font-semibold">{formatPrice(app.monthly_payment)} تومان</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">مجموع بازپرداخت</p>
                <p className="font-semibold">{formatPrice(app.total_payment)} تومان</p>
              </div>
            </div>
            
            {app.status === "draft" && (
              <p className="mt-4 text-sm text-muted-foreground">
                لطفاً اطلاعات تکمیلی را در بخش "درخواست اعتبار" وارد کنید.
              </p>
            )}
            
            {app.status === "approved" && app.approved_at && (
              <p className="mt-4 text-sm text-success">
                تأیید شده در {formatPersianDateWithDay(app.approved_at)}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
