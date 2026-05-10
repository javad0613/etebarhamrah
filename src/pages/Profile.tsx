import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CreditWizard } from "@/components/profile/CreditWizard";
import { InstallmentsTab } from "@/components/profile/InstallmentsTab";
import "react-multi-date-picker/styles/layouts/mobile.css";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { ReferralTab } from "@/components/profile/ReferralTab";
import { OrderCard } from "@/components/profile/OrderCard";
import { CreditApplicationsTab } from "@/components/profile/CreditApplicationsTab";
import { PersianDatePicker } from "@/components/ui/persian-date-picker";
import {
  User,
  ShoppingBag,
  CreditCard,
  Settings,
  LogOut,
  Users as UsersIcon,
  FileCheck,
  Receipt,
} from "lucide-react";
import { useToast, toast } from "@/hooks/use-toast";
import { profileUpdateSchema } from "@/lib/validations";
import { ZodError } from "zod";

const Profile = () => {
  const { user, signOut, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => searchParams.get("tab") || "profile");
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    // Wait for auth to finish loading before redirecting
    if (authLoading) return;
    
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }
    fetchProfile();

    // Handle query params for tab navigation
    const tab = searchParams.get("tab");
    if (tab) {
      setActiveTab(tab);
    }
  }, [isAuthenticated, authLoading, user, navigate, searchParams]);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast({ description: "خطا در دریافت اطلاعات پروفایل", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    if (!user) return;
    
    setOrdersLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              title,
              images
            )
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({ description: "خطا در دریافت سفارشات", variant: "destructive" });
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;

    try {
      const validatedData = profileUpdateSchema.parse({
        full_name: profile.full_name,
        phone: profile.phone,
        national_id: profile.national_id || "",
        birth_date: profile.birth_date || "",
      });

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: validatedData.full_name,
          phone: validatedData.phone,
          national_id: validatedData.national_id || null,
          birth_date: validatedData.birth_date || null,
        })
        .eq("id", user.id);

      if (error) throw error;

      // Refresh profile data
      await fetchProfile();

      toast({ description: "اطلاعات با موفقیت به‌روزرسانی شد" });
    } catch (error: any) {
      // Detailed error handling for validation and backend errors
      if (error instanceof ZodError) {
        error.issues.forEach((issue) => {
          toast({ description: issue.message, variant: "destructive" });
        });
      } else if (error?.message) {
        console.error("Update profile error:", error);
        toast({ description: `خطا در به‌روزرسانی اطلاعات: ${error.message}`, variant: "destructive" });
      } else {
        console.error("Unknown update profile error:", error);
        toast({ description: "خطا در به‌روزرسانی اطلاعات", variant: "destructive" });
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 8 || !/^(?=.*[A-Za-z])(?=.*\d)/.test(newPassword)) {
      toast({ description: "رمز عبور جدید باید حداقل ۸ کاراکتر و شامل حروف و عدد باشد", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ description: "رمزهای عبور مطابقت ندارند", variant: "destructive" });
      return;
    }
    setChangingPassword(true);
    try {
      const email = user?.email;
      if (email && currentPassword) {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
        if (signInError) {
          toast({ description: "رمز عبور فعلی اشتباه است", variant: "destructive" });
          setChangingPassword(false);
          return;
        }
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast({ description: "رمز عبور با موفقیت تغییر کرد" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast({ description: `خطا در تغییر رمز عبور: ${error?.message ?? ""}`, variant: "destructive" });
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center mb-6">
                  <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback>
                      {profile.full_name?.split(" ").map((n: string) => n[0]).join("") || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-lg">{profile.full_name}</h3>
                  <p className="text-sm text-muted-foreground">{profile.phone}</p>
                </div>

                <nav className="space-y-2">
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === "profile"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <User className="h-5 w-5" />
                    <span>اطلاعات شخصی</span>
                  </button>
                   <button
                     onClick={() => {
                       setActiveTab("orders");
                       fetchOrders();
                     }}
                     className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                       activeTab === "orders"
                         ? "bg-primary text-primary-foreground"
                         : "hover:bg-muted"
                     }`}
                   >
                     <ShoppingBag className="h-5 w-5" />
                     <span>سفارشات</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("credit")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === "credit"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <FileCheck className="h-5 w-5" />
                    <span>درخواست اعتبار</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("credit-applications")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === "credit-applications"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <Receipt className="h-5 w-5" />
                    <span>اعتبارات من</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("installments")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === "installments"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <CreditCard className="h-5 w-5" />
                    <span>اقساط من</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("referral")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === "referral"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <UsersIcon className="h-5 w-5" />
                    <span>باشگاه مشتریان</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("settings")}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === "settings"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <Settings className="h-5 w-5" />
                    <span>تنظیمات</span>
                  </button>
                  <button 
                    onClick={signOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>خروج</span>
                  </button>
                </nav>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Info */}
            {activeTab === "profile" && (
              <Card>
                <CardHeader>
                  <CardTitle>اطلاعات شخصی</CardTitle>
                  <CardDescription>اطلاعات حساب کاربری خود را مدیریت کنید</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">نام و نام خانوادگی</Label>
                      <Input 
                        id="name" 
                        value={profile.full_name || ""}
                        onChange={(e) => setProfile({...profile, full_name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">شماره موبایل</Label>
                      <Input 
                        id="phone" 
                        value={profile.phone || ""}
                        onChange={(e) => setProfile({...profile, phone: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nationalId">کد ملی</Label>
                      <Input 
                        id="nationalId" 
                        value={profile.national_id || ""}
                        onChange={(e) => setProfile({...profile, national_id: e.target.value})}
                      />
                    </div>
                    <PersianDatePicker
                      label="تاریخ تولد"
                      value={profile.birth_date || ""}
                      onChange={(date) => setProfile({...profile, birth_date: date})}
                      placeholder="تاریخ تولد خود را انتخاب کنید"
                    />
                    <div className="space-y-2">
                      <Label htmlFor="referralCode">کد معرف</Label>
                      <Input 
                        id="referralCode" 
                        value={profile.referral_code || ""}
                        disabled
                      />
                    </div>
                  </div>
                  <Button type="button" onClick={handleUpdateProfile}>ذخیره تغییرات</Button>
                </CardContent>
              </Card>
            )}

            {/* Credit Wizard */}
            {activeTab === "credit" && <CreditWizard />}

            {/* Credit Applications */}
            {activeTab === "credit-applications" && <CreditApplicationsTab />}

            {/* Orders */}
            {activeTab === "orders" && (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>سفارشات من</CardTitle>
                    <CardDescription>تاریخچه سفارشات شما</CardDescription>
                  </CardHeader>
                </Card>
                
                {ordersLoading ? (
                  <Card>
                    <CardContent className="py-12">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    </CardContent>
                  </Card>
                ) : orders.length === 0 ? (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center">
                        <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">هنوز سفارشی ثبت نشده</h3>
                        <p className="text-muted-foreground mb-4">
                          شما هنوز هیچ سفارشی ثبت نکرده‌اید
                        </p>
                        <Button onClick={() => navigate("/shop")}>
                          مشاهده محصولات
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Installments */}
            {activeTab === "installments" && <InstallmentsTab />}

            {/* Referral */}
            {activeTab === "referral" && <ReferralTab />}

            {/* Settings */}
            {activeTab === "settings" && (
              <Card>
                <CardHeader>
                  <CardTitle>تنظیمات</CardTitle>
                  <CardDescription>تنظیمات حساب کاربری خود را مدیریت کنید</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold">تغییر رمز عبور</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">رمز عبور فعلی</Label>
                        <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">رمز عبور جدید</Label>
                        <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">تکرار رمز عبور جدید</Label>
                        <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                      </div>
                    </div>
                    <Button onClick={handleChangePassword} disabled={changingPassword}>
                      {changingPassword ? "در حال تغییر..." : "تغییر رمز عبور"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
