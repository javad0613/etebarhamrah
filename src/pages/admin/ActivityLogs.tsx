import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatAction, getActionColor } from "@/lib/adminActivityLogger";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Shield, 
  RefreshCw, 
  Search, 
  Clock, 
  User,
  Monitor,
  Activity,
  Download 
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface ActivityLog {
  id: string;
  admin_id: string;
  action: string;
  ip_address: string | null;
  user_agent: string | null;
  details: unknown;
  created_at: string;
}

const ActivityLogs = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [adminProfiles, setAdminProfiles] = useState<Record<string, string>>({});

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("admin_activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      setLogs((data as unknown as ActivityLog[]) || []);

      // Fetch admin profiles for display names
      if (data && data.length > 0) {
        const adminIds = [...new Set(data.map((log) => log.admin_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", adminIds);

        if (profiles) {
          const profileMap: Record<string, string> = {};
          profiles.forEach((p) => {
            profileMap[p.id] = p.full_name || "بدون نام";
          });
          setAdminProfiles(profileMap);
        }
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      log.action.toLowerCase().includes(searchLower) ||
      formatAction(log.action).includes(searchTerm) ||
      adminProfiles[log.admin_id]?.toLowerCase().includes(searchLower) ||
      JSON.stringify(log.details).toLowerCase().includes(searchLower)
    );
  });

  const parseUserAgent = (ua: string | null) => {
    if (!ua) return "نامشخص";
    if (ua.includes("Chrome")) return "Chrome";
    if (ua.includes("Firefox")) return "Firefox";
    if (ua.includes("Safari")) return "Safari";
    if (ua.includes("Edge")) return "Edge";
    return "مرورگر نامشخص";
  };

  const getDeviceType = (ua: string | null) => {
    if (!ua) return "نامشخص";
    if (ua.includes("Mobile")) return "موبایل";
    if (ua.includes("Tablet")) return "تبلت";
    return "دسکتاپ";
  };

  const exportData = (type: "csv" | "excel") => {
    if (filteredLogs.length === 0) {
      toast.error("داده‌ای برای صادرات وجود ندارد");
      return;
    }

    const headers = ["ادمین", "عملیات", "تاریخ", "مرورگر", "دستگاه", "جزئیات"];
    const rows = filteredLogs.map((log) => [
      adminProfiles[log.admin_id] || "ادمین ناشناس",
      formatAction(log.action),
      format(new Date(log.created_at), "yyyy/MM/dd - HH:mm"),
      parseUserAgent(log.user_agent),
      getDeviceType(log.user_agent),
      log.details ? JSON.stringify(log.details) : "",
    ]);

    const separator = type === "csv" ? "," : "\t";
    const bom = "\uFEFF";
    const content = bom + [headers.join(separator), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(separator))].join("\n");
    const mimeType = type === "csv" ? "text/csv;charset=utf-8;" : "application/vnd.ms-excel;charset=utf-8;";
    const ext = type === "csv" ? "csv" : "xls";

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-activity-logs.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`فایل ${ext.toUpperCase()} با موفقیت دانلود شد`);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">گزارش فعالیت‌های ادمین</h1>
              <p className="text-muted-foreground text-sm">
                ردیابی ورود، خروج و عملیات مدیران
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => exportData("excel")} variant="outline" size="sm" disabled={loading || filteredLogs.length === 0}>
              <Download className="h-4 w-4 ml-1" />
              Excel
            </Button>
            <Button onClick={() => exportData("csv")} variant="outline" size="sm" disabled={loading || filteredLogs.length === 0}>
              <Download className="h-4 w-4 ml-1" />
              CSV
            </Button>
            <Button onClick={fetchLogs} variant="outline" disabled={loading}>
              <RefreshCw className={`h-4 w-4 ml-2 ${loading ? "animate-spin" : ""}`} />
              بروزرسانی
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Activity className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{logs.length}</p>
                  <p className="text-sm text-muted-foreground">کل فعالیت‌ها</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <User className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {logs.filter((l) => l.action === "login").length}
                  </p>
                  <p className="text-sm text-muted-foreground">ورود موفق</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {logs.filter((l) => l.action === "logout").length}
                  </p>
                  <p className="text-sm text-muted-foreground">خروج</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <Shield className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {logs.filter((l) => l.action === "unauthorized_access_attempt").length}
                  </p>
                  <p className="text-sm text-muted-foreground">تلاش غیرمجاز</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="جستجو در فعالیت‌ها..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px]">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>هیچ فعالیتی یافت نشد</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <Badge
                            variant="secondary"
                            className={`${getActionColor(log.action)} border-0`}
                          >
                            {formatAction(log.action)}
                          </Badge>
                          <div>
                            <p className="font-medium">
                              {adminProfiles[log.admin_id] || "ادمین ناشناس"}
                            </p>
                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {format(new Date(log.created_at), "yyyy/MM/dd - HH:mm")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Monitor className="h-3 w-3" />
                                {parseUserAgent(log.user_agent)} • {getDeviceType(log.user_agent)}
                              </span>
                            </div>
                            {log.details && typeof log.details === 'object' && Object.keys(log.details as object).length > 0 && (
                              <div className="mt-2 p-2 bg-muted rounded text-xs font-mono">
                                {JSON.stringify(log.details, null, 2)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default ActivityLogs;
