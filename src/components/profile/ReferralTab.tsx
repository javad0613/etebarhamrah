import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Share2, Users, DollarSign, Gift } from "lucide-react";
import { toast } from "sonner";
import { formatPersianDateWithDay } from "@/lib/dateUtils";

interface Profile {
  referral_code: string;
  points: number;
  earnings: number;
}

interface Referral {
  id: string;
  referred_id: string;
  signup_date: string;
  first_purchase_date: string | null;
  total_purchases_amount: number;
  commission_earned: number;
}

export const ReferralTab = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchReferralData();
    }
  }, [user]);

  const fetchReferralData = async () => {
    try {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("referral_code, points, earnings")
        .eq("id", user?.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }

      const { data: referralsData } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user?.id)
        .order("signup_date", { ascending: false });

      if (referralsData) {
        setReferrals(referralsData);
      }
    } catch (error) {
      console.error("Error fetching referral data:", error);
      toast.error("خطا در دریافت اطلاعات معرف");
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

  const copyReferralLink = () => {
    const link = `${window.location.origin}/auth?ref=${profile?.referral_code}`;
    navigator.clipboard.writeText(link);
    toast.success("لینک دعوت کپی شد");
  };

  const shareReferralLink = async () => {
    const link = `${window.location.origin}/auth?ref=${profile?.referral_code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "دعوت به عضویت",
          text: "با استفاده از لینک زیر ثبت‌نام کنید و از تخفیف ویژه بهره‌مند شوید",
          url: link,
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      copyReferralLink();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const referralLink = `${window.location.origin}/auth?ref=${profile?.referral_code}`;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">باشگاه مشتریان</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تعداد دعوت‌ها</p>
                <p className="text-2xl font-bold">{referrals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/10 rounded-lg">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">درآمد شما</p>
                <p className="text-2xl font-bold">{formatPrice(profile?.earnings || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-lg">
                <Gift className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">امتیاز شما</p>
                <p className="text-2xl font-bold">{profile?.points || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QR Code and Link */}
      <Card>
        <CardHeader>
          <CardTitle>کد دعوت شما</CardTitle>
          <CardDescription>
            با اشتراک لینک یا QR Code زیر، دوستان خود را دعوت کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* QR Code */}
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg border">
                <QRCodeSVG
                  value={referralLink}
                  size={200}
                  level="H"
                  includeMargin
                />
              </div>
              <Badge variant="outline" className="text-lg px-4 py-2">
                {profile?.referral_code}
              </Badge>
            </div>

            {/* Link and Actions */}
            <div className="flex flex-col justify-center gap-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">لینک دعوت شما:</p>
                <p className="text-sm font-mono break-all">{referralLink}</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={copyReferralLink} className="flex-1">
                  <Copy className="h-4 w-4 ml-2" />
                  کپی لینک
                </Button>
                <Button onClick={shareReferralLink} variant="outline" className="flex-1">
                  <Share2 className="h-4 w-4 ml-2" />
                  اشتراک‌گذاری
                </Button>
              </div>

              <div className="p-4 bg-primary/10 rounded-lg">
                <p className="text-sm font-medium mb-1">🎁 پاداش دعوت</p>
                <p className="text-xs text-muted-foreground">
                  با هر دعوت موفق، ۵٪ از خریدهای دعوت‌شده را به‌عنوان کمیسیون دریافت کنید!
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle>لیست دعوت‌های شما</CardTitle>
          <CardDescription>مشاهده افرادی که از طریق شما ثبت‌نام کرده‌اند</CardDescription>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              هنوز کسی از طریق شما ثبت‌نام نکرده است
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-right text-sm font-medium">تاریخ ثبت‌نام</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">اولین خرید</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">مجموع خریدها</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">کمیسیون شما</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map((ref) => (
                    <tr key={ref.id} className="border-t">
                      <td className="px-4 py-3 text-sm">{formatDate(ref.signup_date)}</td>
                      <td className="px-4 py-3 text-sm">
                        {ref.first_purchase_date ? formatDate(ref.first_purchase_date) : "-"}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {formatPrice(ref.total_purchases_amount)} تومان
                      </td>
                      <td className="px-4 py-3 text-sm text-success font-medium">
                        {formatPrice(ref.commission_earned)} تومان
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
