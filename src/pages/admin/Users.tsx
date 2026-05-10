import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Search, Eye, Edit, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { formatPersianDateWithDay } from "@/lib/dateUtils";

interface User {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  role: string;
  referral_code: string;
  points: number;
  earnings: number;
  created_at: string;
}

const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editRole, setEditRole] = useState<"admin" | "agent" | "credit_customer" | "customer" | "vendor">("customer");
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    profile_role: "admin" as "admin" | "agent" | "credit_customer" | "customer" | "vendor",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, roleFilter, users]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error: any) {
      toast.error("خطا در بارگذاری کاربران");
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.phone?.includes(searchTerm) ||
          user.referral_code?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter !== "all") {
      filtered = filtered.filter((user) => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  };

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setEditRole(user.role as any);
    setDetailsOpen(true);
  };

  const handleUpdateRole = async () => {
    if (!selectedUser || editRole === selectedUser.role) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: editRole })
        .eq("id", selectedUser.id);

      if (error) throw error;

      toast.success("نقش کاربر با موفقیت تغییر کرد");
      fetchUsers();
      setDetailsOpen(false);
    } catch (error: any) {
      toast.error("خطا در تغییر نقش");
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.full_name || !newUser.email || !newUser.password) {
      toast.error("لطفاً تمام فیلدهای الزامی را پر کنید");
      return;
    }
    if (newUser.password.length < 6) {
      toast.error("رمز عبور باید حداقل ۶ کاراکتر باشد");
      return;
    }
    setCreating(true);
    try {
      // Map profile role -> app_role for user_roles table
      const appRole: "admin" | "seller" | "customer" =
        newUser.profile_role === "admin"
          ? "admin"
          : newUser.profile_role === "vendor"
            ? "seller"
            : "customer";

      const { data, error } = await supabase.functions.invoke("admin-create-user", {
        body: {
          email: newUser.email,
          password: newUser.password,
          full_name: newUser.full_name,
          phone: newUser.phone,
          role: appRole,
          profile_role: newUser.profile_role,
        },
      });

      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      toast.success("کاربر با موفقیت ایجاد شد");
      setCreateOpen(false);
      setNewUser({ full_name: "", email: "", phone: "", password: "", profile_role: "admin" });
      fetchUsers();
    } catch (error: any) {
      toast.error(error?.message ?? "خطا در ایجاد کاربر");
    } finally {
      setCreating(false);
    }
  };

  const getRoleBadge = (role: string) => {
    const config: Record<string, { label: string; className: string }> = {
      admin: { label: "ادمین", className: "bg-destructive" },
      vendor: { label: "فروشنده", className: "bg-purple-500" },
      agent: { label: "نماینده", className: "bg-blue-500" },
      credit_customer: { label: "مشتری اعتباری", className: "bg-success" },
      customer: { label: "مشتری عادی", className: "bg-muted" },
    };
    const roleConfig = config[role] || config.customer;
    return <Badge className={roleConfig.className}>{roleConfig.label}</Badge>;
  };

  const formatDate = (date: string) => {
    return formatPersianDateWithDay(date);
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
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold mb-2">مدیریت کاربران</h1>
            <p className="text-muted-foreground">
              مشاهده و مدیریت تمام کاربران سیستم
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4 ml-2" />
            افزودن کاربر / ادمین
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>فیلتر و جستجو</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="جستجو بر اساس نام، موبایل یا کد معرف..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="نقش کاربر" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه نقش‌ها</SelectItem>
                  <SelectItem value="customer">مشتری عادی</SelectItem>
                  <SelectItem value="credit_customer">مشتری اعتباری</SelectItem>
                  <SelectItem value="agent">نماینده</SelectItem>
                  <SelectItem value="vendor">فروشنده</SelectItem>
                  <SelectItem value="admin">ادمین</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام</TableHead>
                  <TableHead>شماره موبایل</TableHead>
                  <TableHead>نقش</TableHead>
                  <TableHead>کد معرف</TableHead>
                  <TableHead>امتیاز</TableHead>
                  <TableHead>تاریخ ثبت‌نام</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      کاربری یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.full_name || "—"}
                      </TableCell>
                      <TableCell className="font-mono">{user.phone || "—"}</TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {user.referral_code}
                      </TableCell>
                      <TableCell>{user.points}</TableCell>
                      <TableCell>{formatDate(user.created_at)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(user)}
                        >
                          <Eye className="h-4 w-4 ml-2" />
                          جزئیات
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* User Details Dialog */}
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>جزئیات کاربر</DialogTitle>
              <DialogDescription>
                اطلاعات کامل و تغییر نقش کاربر
              </DialogDescription>
            </DialogHeader>

            {selectedUser && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>نام کامل</Label>
                    <p className="font-medium">{selectedUser.full_name || "—"}</p>
                  </div>
                  <div>
                    <Label>شماره موبایل</Label>
                    <p className="font-medium font-mono">{selectedUser.phone || "—"}</p>
                  </div>
                  <div>
                    <Label>کد معرف</Label>
                    <p className="font-medium font-mono">{selectedUser.referral_code}</p>
                  </div>
                  <div>
                    <Label>امتیاز</Label>
                    <p className="font-medium">{selectedUser.points}</p>
                  </div>
                  <div>
                    <Label>درآمد (تومان)</Label>
                    <p className="font-medium">
                      {new Intl.NumberFormat("fa-IR").format(selectedUser.earnings)}
                    </p>
                  </div>
                  <div>
                    <Label>تاریخ ثبت‌نام</Label>
                    <p className="font-medium">{formatDate(selectedUser.created_at)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>تغییر نقش کاربر</Label>
                  <Select value={editRole} onValueChange={(value) => setEditRole(value as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">مشتری عادی</SelectItem>
                      <SelectItem value="credit_customer">مشتری اعتباری</SelectItem>
                      <SelectItem value="agent">نماینده</SelectItem>
                      <SelectItem value="vendor">فروشنده</SelectItem>
                      <SelectItem value="admin">ادمین</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDetailsOpen(false)}>
                    بستن
                  </Button>
                  <Button
                    onClick={handleUpdateRole}
                    disabled={editRole === selectedUser.role}
                  >
                    <Edit className="h-4 w-4 ml-2" />
                    ذخیره تغییرات
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Create User Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>افزودن کاربر جدید</DialogTitle>
              <DialogDescription>
                ایجاد کاربر جدید با نقش دلخواه (شامل ادمین کل)
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>نام کامل *</Label>
                <Input
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  placeholder="نام و نام خانوادگی"
                />
              </div>
              <div className="space-y-2">
                <Label>ایمیل *</Label>
                <Input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="user@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label>شماره موبایل</Label>
                <Input
                  value={newUser.phone}
                  onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                  placeholder="09xxxxxxxxx"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>رمز عبور * (حداقل ۶ کاراکتر)</Label>
                <Input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>نقش کاربر *</Label>
                <Select
                  value={newUser.profile_role}
                  onValueChange={(value) => setNewUser({ ...newUser, profile_role: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">ادمین کل</SelectItem>
                    <SelectItem value="vendor">فروشنده</SelectItem>
                    <SelectItem value="agent">نماینده</SelectItem>
                    <SelectItem value="credit_customer">مشتری اعتباری</SelectItem>
                    <SelectItem value="customer">مشتری عادی</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={creating}>
                  انصراف
                </Button>
                <Button onClick={handleCreateUser} disabled={creating}>
                  <UserPlus className="h-4 w-4 ml-2" />
                  {creating ? "در حال ایجاد..." : "ایجاد کاربر"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default Users;
