import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { 
  ShoppingCart, 
  Users, 
  CreditCard, 
  TrendingUp,
  Package,
  CheckCircle,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatPersianDate } from "@/lib/dateUtils";

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  pendingCreditApplications: number;
  approvedCredits: number;
  totalProducts: number;
  revenueGrowth: number;
  ordersGrowth: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    pendingCreditApplications: 0,
    approvedCredits: 0,
    totalProducts: 0,
    revenueGrowth: 0,
    ordersGrowth: 0,
  });
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [orderStatusData, setOrderStatusData] = useState<any[]>([]);
  const [creditStatusData, setCreditStatusData] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch orders
      const { data: orders } = await supabase
        .from("orders")
        .select("*");

      // Fetch users
      const { data: users } = await supabase
        .from("profiles")
        .select("id");

      // Fetch credit applications
      const { data: creditApps } = await supabase
        .from("credit_applications")
        .select("status, requested_amount");

      // Fetch products
      const { data: products } = await supabase
        .from("products")
        .select("id");

      // Calculate stats
      const totalRevenue = orders?.reduce((sum, order) => sum + Number(order.final_amount || 0), 0) || 0;
      const totalOrders = orders?.length || 0;
      const totalUsers = users?.length || 0;
      const totalProducts = products?.length || 0;
      
      const pendingCredits = creditApps?.filter(
        app => app.status === 'pending' || app.status === 'submitted'
      ).length || 0;
      
      const approvedCredits = creditApps?.filter(
        app => app.status === 'approved'
      ).length || 0;

      // Calculate growth (mock data for now)
      const revenueGrowth = 12.5;
      const ordersGrowth = 8.3;

      setStats({
        totalRevenue,
        totalOrders,
        totalUsers,
        pendingCreditApplications: pendingCredits,
        approvedCredits,
        totalProducts,
        revenueGrowth,
        ordersGrowth,
      });

      // Prepare revenue chart data (last 7 days)
      const revenueByDay = prepareRevenueData(orders || []);
      setRevenueData(revenueByDay);

      // Prepare order status data
      const ordersByStatus = [
        { name: "در انتظار", value: orders?.filter(o => o.status === 'pending').length || 0, color: "#FFA500" },
        { name: "در حال پردازش", value: orders?.filter(o => o.status === 'processing').length || 0, color: "#3B82F6" },
        { name: "ارسال شده", value: orders?.filter(o => o.status === 'shipped').length || 0, color: "#10B981" },
        { name: "تحویل داده شده", value: orders?.filter(o => o.status === 'delivered').length || 0, color: "#22C55E" },
        { name: "لغو شده", value: orders?.filter(o => o.status === 'cancelled').length || 0, color: "#EF4444" },
      ];
      setOrderStatusData(ordersByStatus);

      // Prepare credit status data
      const creditsByStatus = [
        { name: "در انتظار", value: creditApps?.filter(c => c.status === 'pending' || c.status === 'submitted').length || 0, color: "#FFA500" },
        { name: "تأیید شده", value: creditApps?.filter(c => c.status === 'approved').length || 0, color: "#10B981" },
        { name: "رد شده", value: creditApps?.filter(c => c.status === 'rejected').length || 0, color: "#EF4444" },
      ];
      setCreditStatusData(creditsByStatus);

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const prepareRevenueData = (orders: any[]) => {
    const last7Days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = formatPersianDate(date, 'jMM/jDD');
      
      const dayOrders = orders.filter(order => {
        const orderDate = new Date(order.created_at);
        return orderDate.toDateString() === date.toDateString();
      });
      
      const revenue = dayOrders.reduce((sum, order) => sum + Number(order.final_amount || 0), 0);
      
      last7Days.push({
        date: dateStr,
        revenue: Math.round(revenue / 1000000), // Convert to millions
        orders: dayOrders.length,
      });
    }
    
    return last7Days;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">داشبورد مدیریت</h1>
          <p className="text-muted-foreground">خلاصه آمار و عملکرد فروشگاه</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">کل فروش</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPrice(stats.totalRevenue)} تومان</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-success">+{stats.revenueGrowth}%</span> نسبت به ماه قبل
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">تعداد سفارشات</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPrice(stats.totalOrders)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-success">+{stats.ordersGrowth}%</span> نسبت به ماه قبل
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">کاربران</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPrice(stats.totalUsers)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                کل کاربران ثبت‌شده
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">محصولات</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPrice(stats.totalProducts)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                کل محصولات فروشگاه
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Credit Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">درخواست‌های اعتباری</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingCreditApplications}</div>
              <p className="text-xs text-muted-foreground mt-1">در انتظار بررسی</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">اعتبارات تأیید شده</CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approvedCredits}</div>
              <p className="text-xs text-muted-foreground mt-1">تأیید نهایی شده</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">نرخ تأیید</CardTitle>
              <CreditCard className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.approvedCredits + stats.pendingCreditApplications > 0
                  ? Math.round((stats.approvedCredits / (stats.approvedCredits + stats.pendingCreditApplications)) * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">درصد تأیید درخواست‌ها</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>روند فروش (۷ روز اخیر)</CardTitle>
              <CardDescription>فروش روزانه به میلیون تومان</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => [`${formatPrice(value)} میلیون تومان`, 'فروش']}
                    labelStyle={{ fontFamily: 'inherit' }}
                  />
                  <Legend wrapperStyle={{ fontFamily: 'inherit' }} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="فروش"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Order Status Chart */}
          <Card>
            <CardHeader>
              <CardTitle>وضعیت سفارشات</CardTitle>
              <CardDescription>توزیع سفارشات بر اساس وضعیت</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [value, 'تعداد']}
                    labelStyle={{ fontFamily: 'inherit' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Orders per Day Chart */}
          <Card>
            <CardHeader>
              <CardTitle>تعداد سفارشات روزانه</CardTitle>
              <CardDescription>سفارشات ثبت شده در ۷ روز اخیر</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => [value, 'تعداد سفارش']}
                    labelStyle={{ fontFamily: 'inherit' }}
                  />
                  <Legend wrapperStyle={{ fontFamily: 'inherit' }} />
                  <Bar dataKey="orders" fill="hsl(var(--primary))" name="سفارشات" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Credit Status Chart */}
          <Card>
            <CardHeader>
              <CardTitle>وضعیت درخواست‌های اعتباری</CardTitle>
              <CardDescription>توزیع درخواست‌ها بر اساس وضعیت</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={creditStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {creditStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [value, 'تعداد']}
                    labelStyle={{ fontFamily: 'inherit' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;