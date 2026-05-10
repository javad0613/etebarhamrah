import { ReactNode, useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/admin/NotificationBell";
import {
  LayoutDashboard,
  Users,
  Package,
  Grid,
  CreditCard,
  ShoppingBag,
  Image,
  LogOut,
  Menu,
  X,
  Home,
  Shield,
  FileText,
  HelpCircle,
  Mail,
} from "lucide-react";
import { toast } from "sonner";

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut, isAdmin, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate("/auth");
        return;
      }
      
      if (!isAdmin) {
        toast.error("دسترسی غیرمجاز");
        navigate("/");
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  const menuItems = [
    { icon: LayoutDashboard, label: "داشبورد", path: "/admin" },
    { icon: Users, label: "کاربران", path: "/admin/users" },
    { icon: Users, label: "CRM", path: "/admin/crm" },
    { icon: Package, label: "محصولات", path: "/admin/products" },
    { icon: Grid, label: "دسته‌بندی‌ها", path: "/admin/categories" },
    { icon: CreditCard, label: "طرح‌های اعتباری", path: "/admin/credit-plans" },
    { icon: CreditCard, label: "درخواست‌های اعتبار", path: "/admin/credit-applications" },
    { icon: ShoppingBag, label: "سفارشات", path: "/admin/orders" },
    { icon: Image, label: "استوری‌ها", path: "/admin/stories" },
    { icon: Image, label: "بنر و اسلایدر", path: "/admin/banners" },
    { icon: FileText, label: "صفحات سایت", path: "/admin/site-pages" },
    { icon: HelpCircle, label: "سوالات متداول", path: "/admin/faqs" },
    { icon: Mail, label: "تماس با ما", path: "/admin/contact" },
    { icon: Shield, label: "گزارش فعالیت‌ها", path: "/admin/activity-logs" },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (!authLoading && !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b p-4 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X /> : <Menu />}
        </Button>
        <h1 className="text-xl font-bold">پنل ادمین</h1>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <Link to="/">
            <Button variant="ghost" size="icon">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 z-40 h-screen transition-transform ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        } lg:translate-x-0 w-64 bg-card border-l`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold text-primary">پنل ادمین</h1>
            <p className="text-sm text-muted-foreground mt-1">مدیریت سیستم</p>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          setSidebarOpen(false);
                        }
                      }}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t space-y-2">
            <Link to="/">
              <Button variant="outline" className="w-full justify-start" size="sm">
                <Home className="h-4 w-4 ml-2" />
                بازگشت به سایت
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              size="sm"
              onClick={signOut}
            >
              <LogOut className="h-4 w-4 ml-2" />
              خروج
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:mr-64 pt-20 lg:pt-0 min-h-screen">
        <div className="container-custom py-8">{children}</div>
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
