import { supabase } from "@/integrations/supabase/client";

export type AdminAction = 
  | 'login'
  | 'logout'
  | 'login_failed'
  | 'unauthorized_access_attempt'
  | 'view_users'
  | 'update_user'
  | 'view_orders'
  | 'update_order'
  | 'view_credit_applications'
  | 'approve_credit'
  | 'reject_credit'
  | 'view_products'
  | 'create_product'
  | 'update_product'
  | 'delete_product';

interface LogDetails {
  [key: string]: unknown;
}

export const logAdminActivity = async (
  adminId: string,
  action: AdminAction,
  details?: LogDetails
): Promise<void> => {
  try {
    const { error } = await supabase
      .from("admin_activity_logs")
      .insert({
        admin_id: adminId,
        action,
        user_agent: navigator.userAgent,
        details: details || {},
      } as any);

    if (error) {
      console.error("Failed to log admin activity:", error);
    }
  } catch (error) {
    console.error("Error logging admin activity:", error);
  }
};

export const getAdminActivityLogs = async (limit = 50) => {
  const { data, error } = await supabase
    .from("admin_activity_logs")
    .select(`
      *
    `)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch admin activity logs:", error);
    return [];
  }

  return data || [];
};

export const formatAction = (action: string): string => {
  const actionLabels: Record<string, string> = {
    login: "ورود به سیستم",
    logout: "خروج از سیستم",
    login_failed: "تلاش ناموفق ورود",
    unauthorized_access_attempt: "تلاش دسترسی غیرمجاز",
    view_users: "مشاهده کاربران",
    update_user: "بروزرسانی کاربر",
    view_orders: "مشاهده سفارشات",
    update_order: "بروزرسانی سفارش",
    view_credit_applications: "مشاهده درخواست‌های اعتبار",
    approve_credit: "تایید اعتبار",
    reject_credit: "رد اعتبار",
    view_products: "مشاهده محصولات",
    create_product: "ایجاد محصول",
    update_product: "بروزرسانی محصول",
    delete_product: "حذف محصول",
  };

  return actionLabels[action] || action;
};

export const getActionColor = (action: string): string => {
  if (action.includes("failed") || action.includes("unauthorized")) {
    return "text-red-500 bg-red-500/10";
  }
  if (action === "logout") {
    return "text-amber-500 bg-amber-500/10";
  }
  if (action === "login") {
    return "text-emerald-500 bg-emerald-500/10";
  }
  if (action.includes("delete") || action.includes("reject")) {
    return "text-red-500 bg-red-500/10";
  }
  if (action.includes("approve") || action.includes("create")) {
    return "text-emerald-500 bg-emerald-500/10";
  }
  return "text-blue-500 bg-blue-500/10";
};
