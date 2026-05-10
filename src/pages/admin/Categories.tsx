import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit, Trash, FolderTree, Search, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean | null;
  display_order: number | null;
  parent_id: string | null;
  created_at: string | null;
}

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [productCounts, setProductCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState("0");
  const [parentId, setParentId] = useState<string>("none");

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      setCategories(data || []);

      // Count products per category
      const { data: products } = await supabase
        .from("products")
        .select("category_id");
      const counts: Record<string, number> = {};
      (products || []).forEach((p: any) => {
        if (p.category_id) counts[p.category_id] = (counts[p.category_id] || 0) + 1;
      });
      setProductCounts(counts);
    } catch {
      toast.error("خطا در بارگذاری دسته‌بندی‌ها");
    } finally {
      setLoading(false);
    }
  };

  const openDialog = (cat?: Category) => {
    if (cat) {
      setEditing(cat);
      setName(cat.name);
      setDescription(cat.description || "");
      setIcon(cat.icon || "");
      setIsActive(cat.is_active !== false);
      setDisplayOrder(String(cat.display_order || 0));
      setParentId(cat.parent_id || "none");
    } else {
      setEditing(null);
      setName(""); setDescription(""); setIcon("");
      setIsActive(true); setDisplayOrder("0"); setParentId("none");
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim()) { toast.error("نام دسته‌بندی الزامی است"); return; }

    const slug = name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\u0600-\u06FFa-z0-9-]/g, "");
    const data = {
      name: name.trim(),
      slug: slug || `cat-${Date.now()}`,
      description: description || null,
      icon: icon || null,
      is_active: isActive,
      display_order: parseInt(displayOrder) || 0,
      parent_id: parentId === "none" ? null : parentId,
    };

    try {
      if (editing) {
        const { error } = await supabase.from("categories").update(data).eq("id", editing.id);
        if (error) throw error;
        toast.success("دسته‌بندی به‌روزرسانی شد");
      } else {
        const { error } = await supabase.from("categories").insert([data]);
        if (error) throw error;
        toast.success("دسته‌بندی اضافه شد");
      }
      fetchCategories();
      setDialogOpen(false);
    } catch {
      toast.error("خطا در ذخیره دسته‌بندی");
    }
  };

  const handleDelete = async (id: string) => {
    const hasChildren = categories.some(c => c.parent_id === id);
    const productCount = productCounts[id] || 0;
    if (hasChildren) {
      toast.error("ابتدا زیردسته‌های این دسته را حذف کنید");
      return;
    }
    if (productCount > 0) {
      toast.error(`این دسته شامل ${productCount} محصول است و قابل حذف نیست`);
      return;
    }
    if (!confirm("آیا از حذف این دسته‌بندی مطمئن هستید؟")) return;
    try {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
      toast.success("دسته‌بندی حذف شد");
      fetchCategories();
    } catch {
      toast.error("خطا در حذف دسته‌بندی");
    }
  };

  const getParentName = (parentId: string | null) => {
    if (!parentId) return "—";
    return categories.find(c => c.id === parentId)?.name || "—";
  };

  // Build tree: parents first, then their children indented
  const buildTree = (): Array<Category & { depth: number }> => {
    const result: Array<Category & { depth: number }> = [];
    const filtered = search
      ? categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
      : categories;
    if (search) return filtered.map(c => ({ ...c, depth: 0 }));

    const addChildren = (parentId: string | null, depth: number) => {
      categories
        .filter(c => c.parent_id === parentId)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
        .forEach(c => {
          result.push({ ...c, depth });
          addChildren(c.id, depth + 1);
        });
    };
    addChildren(null, 0);
    return result;
  };

  const treeRows = buildTree();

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">مدیریت دسته‌بندی‌ها</h1>
            <p className="text-muted-foreground">{categories.length} دسته‌بندی</p>
          </div>
          <Button onClick={() => openDialog()}>
            <Plus className="h-4 w-4 ml-2" />
            افزودن دسته‌بندی
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="جستجوی دسته‌بندی..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-10 max-w-md"
          />
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام</TableHead>
                  <TableHead>دسته والد</TableHead>
                  <TableHead>تعداد محصول</TableHead>
                  <TableHead>ترتیب</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {treeRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      <FolderTree className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      دسته‌بندی‌ای یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  treeRows.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center" style={{ paddingRight: `${cat.depth * 20}px` }}>
                          {cat.depth > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground ml-1" />}
                          {cat.icon && <span className="ml-2">{cat.icon}</span>}
                          {cat.name}
                        </div>
                      </TableCell>
                      <TableCell>{getParentName(cat.parent_id)}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{productCounts[cat.id] || 0}</Badge>
                      </TableCell>
                      <TableCell>{cat.display_order}</TableCell>
                      <TableCell>
                        <Badge variant={cat.is_active !== false ? "default" : "secondary"}>
                          {cat.is_active !== false ? "فعال" : "غیرفعال"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openDialog(cat)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(cat.id)}>
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}</DialogTitle>
              <DialogDescription>اطلاعات دسته‌بندی را وارد کنید</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>نام دسته‌بندی *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: موبایل" />
              </div>
              <div className="space-y-2">
                <Label>توضیحات</Label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="توضیحات دسته‌بندی..." rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>آیکون (ایموجی)</Label>
                  <Input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="📱" />
                </div>
                <div className="space-y-2">
                  <Label>ترتیب نمایش</Label>
                  <Input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>دسته والد</Label>
                <Select value={parentId} onValueChange={setParentId}>
                  <SelectTrigger><SelectValue placeholder="بدون والد" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون والد</SelectItem>
                    {categories.filter(c => c.id !== editing?.id).map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={isActive} onCheckedChange={setIsActive} />
                <Label>فعال</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>انصراف</Button>
                <Button onClick={handleSave}>{editing ? "به‌روزرسانی" : "افزودن"}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default Categories;
