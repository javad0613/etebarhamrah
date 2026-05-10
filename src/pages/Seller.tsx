import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, ShoppingBag, TrendingUp } from "lucide-react";

const Seller = () => {
  const { user, isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ sales: 0, customers: 0, commission: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (!isSeller) {
      navigate("/");
      return;
    }
    fetchStats();
  }, [isAuthenticated, isSeller]);

  const fetchStats = async () => {
    try {
      const { data } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user?.id);

      if (data) {
        setStats({
          sales: data.reduce((sum, r) => sum + r.total_purchases_amount, 0),
          customers: data.length,
          commission: data.reduce((sum, r) => sum + r.commission_earned, 0),
        });
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("fa-IR").format(price);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container-custom py-8">
        <h1 className="text-3xl font-bold mb-8">پنل فروشنده</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                فروش کل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{formatPrice(stats.sales)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                مشتریان
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.customers}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                کمیسیون
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{formatPrice(stats.commission)}</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Seller;
