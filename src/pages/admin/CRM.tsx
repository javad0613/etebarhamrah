import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Search, Eye, Phone, Mail, MapPin, Briefcase, Users as UsersIcon, CreditCard, ShoppingBag, FileText } from "lucide-react";
import { toast } from "sonner";
import { formatPersianDateWithDay } from "@/lib/dateUtils";

interface User {
  id: string;
  full_name: string;
  phone: string;
  created_at: string;
  referral_code: string;
  points: number;
  earnings: number;
}

interface UserRole {
  role: string;
}

interface Address {
  province: string;
  city: string;
  full_address: string;
}

interface JobInfo {
  title: string;
  company_name: string;
  monthly_income: number;
}

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  status: string;
  created_at: string;
}

interface Installment {
  id: string;
  amount: number;
  due_date: string;
  status: string;
}

interface Note {
  id: string;
  note: string;
  type: string;
  created_at: string;
}

const CRM = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [userAddress, setUserAddress] = useState<Address | null>(null);
  const [userJob, setUserJob] = useState<JobInfo | null>(null);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [userInstallments, setUserInstallments] = useState<Installment[]>([]);
  const [userNotes, setUserNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState("");
  const [noteType, setNoteType] = useState("general");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, phone, created_at, referral_code, points, earnings")
        .order("created_at", { ascending: false });

      if (data) {
        setUsers(data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("خطا در دریافت کاربران");
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    if (!searchTerm) {
      setFilteredUsers(users);
      setCurrentPage(1);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.full_name?.toLowerCase().includes(term) ||
        user.phone?.includes(term) ||
        user.referral_code?.toLowerCase().includes(term)
    );
    setFilteredUsers(filtered);
    setCurrentPage(1);
  };

  const handleViewDetails = async (user: User) => {
    setSelectedUser(user);
    setDialogOpen(true);

    try {
      // Fetch user roles
      const { data: rolesData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      if (rolesData) setUserRoles(rolesData);

      // Fetch address
      const { data: addressData } = await supabase
        .from("addresses")
        .select("province, city, full_address")
        .eq("user_id", user.id)
        .eq("is_default", true)
        .maybeSingle();
      setUserAddress(addressData);

      // Fetch job info
      const { data: jobData } = await supabase
        .from("job_info")
        .select("title, company_name, monthly_income")
        .eq("user_id", user.id)
        .maybeSingle();
      setUserJob(jobData);

      // Fetch orders
      const { data: ordersData } = await supabase
        .from("orders")
        .select("id, order_number, total_amount, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (ordersData) setUserOrders(ordersData);

      // Fetch installments
      const { data: installmentsData } = await supabase
        .from("installments")
        .select("id, amount, due_date, status")
        .in("order_id", ordersData?.map(o => o.id) || [])
        .order("due_date", { ascending: true })
        .limit(10);
      if (installmentsData) setUserInstallments(installmentsData);

      // Fetch notes
      const { data: notesData } = await supabase
        .from("crm_notes")
        .select("id, note, type, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (notesData) setUserNotes(notesData);
    } catch (error) {
      console.error("Error fetching user details:", error);
      toast.error("خطا در دریافت جزئیات کاربر");
    }
  };

  const handleAddNote = async () => {
    if (!newNote || !selectedUser) return;

    try {
      const { error } = await supabase.from("crm_notes").insert({
        user_id: selectedUser.id,
        note: newNote,
        type: noteType,
        created_by: (await supabase.auth.getUser()).data.user?.id,
      });

      if (error) throw error;

      toast.success("یادداشت با موفقیت ثبت شد");
      setNewNote("");
      
      // Refresh notes
      const { data: notesData } = await supabase
        .from("crm_notes")
        .select("id, note, type, created_at")
        .eq("user_id", selectedUser.id)
        .order("created_at", { ascending: false });
      if (notesData) setUserNotes(notesData);
    } catch (error) {
      console.error("Error adding note:", error);
      toast.error("خطا در ثبت یادداشت");
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const formatDate = (date: string) => {
    return formatPersianDateWithDay(date);
  };

  const getRoleBadge = (role: string) => {
    const config: Record<string, { label: string; className: string }> = {
      admin: { label: "ادمین", className: "bg-destructive" },
      seller: { label: "فروشنده", className: "bg-primary" },
      customer: { label: "مشتری", className: "bg-success" },
    };
    const roleConfig = config[role] || config.customer;
    return <Badge className={roleConfig.className}>{roleConfig.label}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      paid: { label: "پرداخت شده", className: "bg-success" },
      pending: { label: "در انتظار", className: "bg-accent" },
      overdue: { label: "معوقه", className: "bg-destructive" },
      delivered: { label: "تحویل شده", className: "bg-success" },
      processing: { label: "در حال پردازش", className: "bg-primary" },
    };
    const statusConfig = config[status] || config.pending;
    return <Badge className={statusConfig.className}>{statusConfig.label}</Badge>;
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">مدیریت ارتباط با مشتری (CRM)</h1>
          <p className="text-muted-foreground">
            مشاهده و مدیریت اطلاعات کاربران
          </p>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="جستجو بر اساس نام، موبایل یا کد معرف..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>لیست کاربران</CardTitle>
            <CardDescription>نمایش {currentUsers.length} از {filteredUsers.length} کاربر</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-right text-sm font-medium">نام</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">موبایل</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">کد معرف</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">امتیاز</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">تاریخ عضویت</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers.map((user) => (
                    <tr key={user.id} className="border-t">
                      <td className="px-4 py-3 text-sm font-medium">{user.full_name}</td>
                      <td className="px-4 py-3 text-sm">{user.phone}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline">{user.referral_code}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.points}</td>
                      <td className="px-4 py-3 text-sm">{formatDate(user.created_at)}</td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(user)}
                        >
                          <Eye className="h-4 w-4 ml-2" />
                          مشاهده
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <Button 
                  variant="outline" 
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  قبلی
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button 
                  variant="outline" 
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  بعدی
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* User Details Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>جزئیات کاربر: {selectedUser?.full_name}</DialogTitle>
              <DialogDescription>
                مشاهده کامل اطلاعات و تاریخچه کاربر
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="info">اطلاعات</TabsTrigger>
                <TabsTrigger value="orders">سفارشات</TabsTrigger>
                <TabsTrigger value="installments">اقساط</TabsTrigger>
                <TabsTrigger value="notes">یادداشت‌ها</TabsTrigger>
                <TabsTrigger value="referral">دعوت‌ها</TabsTrigger>
              </TabsList>

              {/* Info Tab */}
              <TabsContent value="info" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        تماس
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedUser?.phone}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <UsersIcon className="h-4 w-4" />
                        نقش‌ها
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex gap-2">
                      {userRoles.map((r, i) => (
                        <span key={i}>{getRoleBadge(r.role)}</span>
                      ))}
                    </CardContent>
                  </Card>

                  {userAddress && (
                    <Card className="col-span-2">
                      <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          آدرس
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">
                          {userAddress.province} - {userAddress.city}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {userAddress.full_address}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {userJob && (
                    <Card className="col-span-2">
                      <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          شغل
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">
                          {userJob.title} در {userJob.company_name}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          درآمد ماهانه: {formatPrice(userJob.monthly_income)} تومان
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Orders Tab */}
              <TabsContent value="orders">
                <div className="space-y-4">
                  {userOrders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">سفارشی یافت نشد</p>
                  ) : (
                    userOrders.map((order) => (
                      <Card key={order.id}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{order.order_number}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatDate(order.created_at)}
                              </p>
                            </div>
                            <div className="text-left">
                              {getStatusBadge(order.status)}
                              <p className="text-sm font-medium mt-1">
                                {formatPrice(order.total_amount)} تومان
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Installments Tab */}
              <TabsContent value="installments">
                <div className="space-y-4">
                  {userInstallments.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">قسطی یافت نشد</p>
                  ) : (
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-muted">
                          <tr>
                            <th className="px-4 py-3 text-right text-sm font-medium">مبلغ</th>
                            <th className="px-4 py-3 text-right text-sm font-medium">سررسید</th>
                            <th className="px-4 py-3 text-right text-sm font-medium">وضعیت</th>
                          </tr>
                        </thead>
                        <tbody>
                          {userInstallments.map((inst) => (
                            <tr key={inst.id} className="border-t">
                              <td className="px-4 py-3 text-sm">
                                {formatPrice(inst.amount)} تومان
                              </td>
                              <td className="px-4 py-3 text-sm">{formatDate(inst.due_date)}</td>
                              <td className="px-4 py-3">{getStatusBadge(inst.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Notes Tab */}
              <TabsContent value="notes" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">افزودن یادداشت جدید</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>نوع یادداشت</Label>
                      <select
                        value={noteType}
                        onChange={(e) => setNoteType(e.target.value)}
                        className="w-full p-2 border rounded-md"
                      >
                        <option value="general">عمومی</option>
                        <option value="call">تماس تلفنی</option>
                        <option value="meeting">جلسه</option>
                        <option value="follow_up">پیگیری</option>
                      </select>
                    </div>
                    <Textarea
                      placeholder="یادداشت خود را وارد کنید..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      rows={3}
                    />
                    <Button onClick={handleAddNote}>ثبت یادداشت</Button>
                  </CardContent>
                </Card>

                {userNotes.map((note) => (
                  <Card key={note.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-2">
                        <Badge variant="outline">{note.type}</Badge>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(note.created_at)}
                        </p>
                      </div>
                      <p className="text-sm">{note.note}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* Referral Tab */}
              <TabsContent value="referral">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">امتیاز</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{selectedUser?.points || 0}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">درآمد</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">
                          {formatPrice(selectedUser?.earnings || 0)}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">کد معرف</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="outline" className="text-lg">
                        {selectedUser?.referral_code}
                      </Badge>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default CRM;
