import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, Clock, CheckCircle, XCircle, Truck } from "lucide-react";
import { formatPersianDateWithDay } from "@/lib/dateUtils";

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  products: {
    title: string;
    images: string[];
  };
}

interface OrderCardProps {
  order: {
    id: string;
    order_number: string;
    created_at: string;
    status: string;
    final_amount: number;
    is_installment: boolean;
    tracking_number?: string;
    order_items: OrderItem[];
  };
}

const statusConfig = {
  pending: { label: "در انتظار پرداخت", icon: Clock, color: "bg-yellow-500" },
  paid: { label: "پرداخت شده", icon: CheckCircle, color: "bg-blue-500" },
  processing: { label: "در حال پردازش", icon: Package, color: "bg-purple-500" },
  shipped: { label: "ارسال شده", icon: Truck, color: "bg-indigo-500" },
  delivered: { label: "تحویل داده شده", icon: CheckCircle, color: "bg-green-500" },
  cancelled: { label: "لغو شده", icon: XCircle, color: "bg-red-500" },
};

export const OrderCard = ({ order }: OrderCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const formatDate = (dateString: string) => {
    return formatPersianDateWithDay(dateString);
  };

  const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
          <div>
            <h3 className="font-semibold text-lg mb-1">سفارش #{order.order_number}</h3>
            <p className="text-sm text-muted-foreground">
              {formatDate(order.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="flex items-center gap-1">
              <StatusIcon className="h-3 w-3" />
              {status.label}
            </Badge>
            {order.is_installment && (
              <Badge variant="outline" className="bg-accent/10">
                اقساطی
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          {order.order_items?.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                <img
                  src={item.products?.images?.[0] || "/placeholder.svg"}
                  alt={item.products?.title || "محصول"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.products?.title || "محصول"}</p>
                <p className="text-sm text-muted-foreground">
                  تعداد: {item.quantity} × {formatPrice(item.unit_price)} تومان
                </p>
              </div>
              <div className="text-left">
                <p className="font-semibold">{formatPrice(item.total_price)} تومان</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t pt-4 flex items-center justify-between">
          <div>
            <span className="text-muted-foreground text-sm">مبلغ کل:</span>
            <span className="font-bold text-lg mr-2">{formatPrice(order.final_amount)} تومان</span>
          </div>
          {order.tracking_number && (
            <Button variant="outline" size="sm">
              کد پیگیری: {order.tracking_number}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
