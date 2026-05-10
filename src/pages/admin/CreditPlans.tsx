import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash } from "lucide-react";
import { toast } from "sonner";

interface CreditPlan {
  id: string;
  name: string;
  slug: string;
  duration_months: number;
  fee_percentage: number;
  down_payment_percentage: number;
  credit_limit: number;
  is_active: boolean;
}

const CreditPlans = () => {
  const [plans, setPlans] = useState<CreditPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<CreditPlan | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    duration_months: 6,
    fee_percentage: 15,
    down_payment_percentage: 20,
    credit_limit: 100000000,
    is_active: true,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const { data } = await supabase
        .from("credit_plans")
        .select("*")
        .order("duration_months", { ascending: true });

      if (data) setPlans(data);
    } catch (error) {
      console.error("Error fetching plans:", error);
      toast.error("خطا در دریافت طرح‌های اعتباری");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (editingPlan) {
        const { error } = await supabase
          .from("credit_plans")
          .update(formData)
          .eq("id", editingPlan.id);

        if (error) throw error;
        toast.success("طرح اعتباری به‌روزرسانی شد");
      } else {
        const { error } = await supabase
          .from("credit_plans")
          .insert([formData]);

        if (error) throw error;
        toast.success("طرح اعتباری جدید ایجاد شد");
      }

      setDialogOpen(false);
      resetForm();
      fetchPlans();
    } catch (error: any) {
      toast.error(error.message || "خطا در ذخیره طرح");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این طرح اطمینان دارید؟")) return;

    try {
      const { error } = await supabase
        .from("credit_plans")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast.success("طرح حذف شد");
      fetchPlans();
    } catch (error: any) {
      toast.error(error.message || "خطا در حذف طرح");
    }
  };

  const handleEdit = (plan: CreditPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      slug: plan.slug,
      duration_months: plan.duration_months,
      fee_percentage: plan.fee_percentage,
      down_payment_percentage: plan.down_payment_percentage,
      credit_limit: plan.credit_limit,
      is_active: plan.is_active,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingPlan(null);
    setFormData({
      name: "",
      slug: "",
      duration_months: 6,
      fee_percentage: 15,
      down_payment_percentage: 20,
      credit_limit: 100000000,
      is_active: true,
    });
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("fa-IR").format(price);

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">مدیریت طرح‌های اعتباری</h1>
            <p className="text-muted-foreground">مدیریت نرخ سود و شرایط اقساط</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 ml-2" />
                طرح جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingPlan ? "ویرایش طرح اعتباری" : "طرح اعتباری جدید"}
                </DialogTitle>
                <DialogDescription>
                  اطلاعات طرح اعتباری را وارد کنید
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>نام طرح</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="طرح ۶ ماهه"
                  />
                </div>

                <div className="space-y-2">
                  <Label>شناسه (Slug)</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="6-month-plan"
                  />
                </div>

                <div className="space-y-2">
                  <Label>مدت (ماه)</Label>
                  <Input
                    type="number"
                    value={formData.duration_months}
                    onChange={(e) => setFormData({ ...formData, duration_months: parseInt(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>نرخ کارمزد (%)</Label>
                  <Input
                    type="number"
                    value={formData.fee_percentage}
                    onChange={(e) => setFormData({ ...formData, fee_percentage: parseInt(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>پیش‌پرداخت حداقل (%)</Label>
                  <Input
                    type="number"
                    value={formData.down_payment_percentage}
                    onChange={(e) => setFormData({ ...formData, down_payment_percentage: parseInt(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>سقف اعتبار (تومان)</Label>
                  <Input
                    type="number"
                    value={formData.credit_limit}
                    onChange={(e) => setFormData({ ...formData, credit_limit: parseInt(e.target.value) })}
                  />
                </div>

                <div className="col-span-2 flex items-center gap-2">
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label>فعال</Label>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  لغو
                </Button>
                <Button onClick={handleSave}>ذخیره</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card key={plan.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.duration_months} ماه</CardDescription>
                  </div>
                  {plan.is_active ? (
                    <Badge className="bg-success">فعال</Badge>
                  ) : (
                    <Badge variant="secondary">غیرفعال</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">نرخ کارمزد:</span>
                    <span className="font-medium">{plan.fee_percentage}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">پیش‌پرداخت حداقل:</span>
                    <span className="font-medium">{plan.down_payment_percentage}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">سقف اعتبار:</span>
                    <span className="font-medium">{formatPrice(plan.credit_limit)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(plan)}
                  >
                    <Edit className="h-4 w-4 ml-2" />
                    ویرایش
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(plan.id)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default CreditPlans;
