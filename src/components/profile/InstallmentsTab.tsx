import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { formatPersianDateWithDay } from "@/lib/dateUtils";

interface Installment {
  id: string;
  installment_number: number;
  amount: number;
  due_date: string;
  paid_date: string | null;
  status: string;
  order_id: string;
}

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  created_at: string;
}

export const InstallmentsTab = () => {
  const { user } = useAuth();
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [orders, setOrders] = useState<Record<string, Order>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchInstallments();
    }
  }, [user]);

  const fetchInstallments = async () => {
    try {
      const { data: ordersData } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user?.id)
        .eq("is_installment", true);

      if (ordersData) {
        const ordersMap: Record<string, Order> = {};
        ordersData.forEach((order) => {
          ordersMap[order.id] = order;
        });
        setOrders(ordersMap);

        const orderIds = ordersData.map(o => o.id);
        const { data: installmentsData } = await supabase
          .from("installments")
          .select("*")
          .in("order_id", orderIds)
          .order("due_date", { ascending: true });

        if (installmentsData) {
          setInstallments(installmentsData);
        }
      }
    } catch (error) {
      console.error("Error fetching installments:", error);
      toast.error("خطا در دریافت اطلاعات اقساط");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const formatDate = (date: string) => {
    return formatPersianDateWithDay(date);
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      paid: { label: "پرداخت شده", className: "bg-success" },
      pending: { label: "در انتظار پرداخت", className: "bg-accent" },
      overdue: { label: "معوقه", className: "bg-destructive" },
    };
    const statusConfig = config[status] || config.pending;
    return <Badge className={statusConfig.className}>{statusConfig.label}</Badge>;
  };

  const calculateProgress = (orderId: string) => {
    const orderInstallments = installments.filter(i => i.order_id === orderId);
    const paidCount = orderInstallments.filter(i => i.status === "paid").length;
    return (paidCount / orderInstallments.length) * 100;
  };

  const groupedByOrder = installments.reduce((acc, inst) => {
    if (!acc[inst.order_id]) {
      acc[inst.order_id] = [];
    }
    acc[inst.order_id].push(inst);
    return acc;
  }, {} as Record<string, Installment[]>);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (Object.keys(groupedByOrder).length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <CreditCard className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">هیچ قسطی یافت نشد</p>
          <Button asChild>
            <a href="/credit">درخواست اعتبار جدید</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">اقساط من</h2>
        <Button asChild>
          <a href="/credit">درخواست اعتبار جدید</a>
        </Button>
      </div>

      {Object.entries(groupedByOrder).map(([orderId, orderInstallments]) => {
        const order = orders[orderId];
        const paidCount = orderInstallments.filter(i => i.status === "paid").length;
        const progress = calculateProgress(orderId);
        const nextDue = orderInstallments.find(i => i.status === "pending");

        return (
          <Card key={orderId}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>سفارش {order?.order_number}</CardTitle>
                  <CardDescription>
                    {formatDate(order?.created_at || "")} • {formatPrice(order?.total_amount || 0)} تومان
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Progress */}
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span>پیشرفت پرداخت</span>
                  <span className="font-semibold">
                    {paidCount} از {orderInstallments.length} قسط
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Next Payment */}
              {nextDue && (
                <div className="bg-accent/10 p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-accent" />
                    <div>
                      <p className="text-sm font-medium">سررسید قسط بعدی</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(nextDue.due_date)} • {formatPrice(nextDue.amount)} تومان
                      </p>
                    </div>
                  </div>
                  <Button className="bg-accent hover:bg-accent/90">
                    پرداخت قسط
                  </Button>
                </div>
              )}

              {/* Installments Table */}
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-right text-sm font-medium">قسط</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">مبلغ</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">سررسید</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderInstallments.map((inst) => (
                      <tr key={inst.id} className="border-t">
                        <td className="px-4 py-3 text-sm">قسط {inst.installment_number}</td>
                        <td className="px-4 py-3 text-sm">{formatPrice(inst.amount)} تومان</td>
                        <td className="px-4 py-3 text-sm">{formatDate(inst.due_date)}</td>
                        <td className="px-4 py-3">{getStatusBadge(inst.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
