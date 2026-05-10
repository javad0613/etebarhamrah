import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Upload, GripVertical, Image as ImageIcon } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  display_order: number;
  is_active: boolean;
  recommended_width: number;
  recommended_height: number;
  created_at: string;
}

interface SortableBannerProps {
  banner: Banner;
  onEdit: (banner: Banner) => void;
  onDelete: (id: string) => void;
  onToggle: (banner: Banner) => void;
}

const SortableBannerCard = ({ banner, onEdit, onDelete, onToggle }: SortableBannerProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: banner.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`${!banner.is_active ? "opacity-50" : ""} ${isDragging ? "shadow-lg" : ""}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing touch-none p-1 hover:bg-muted rounded"
          >
            <GripVertical className="h-5 w-5 text-muted-foreground" />
          </button>
          <img
            src={banner.image_url}
            alt={banner.title}
            className="w-40 h-20 object-cover rounded flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{banner.title}</h3>
            {banner.subtitle && (
              <p className="text-sm text-muted-foreground truncate">{banner.subtitle}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              لینک: {banner.link_url || "—"} | ترتیب: {banner.display_order}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Switch checked={banner.is_active} onCheckedChange={() => onToggle(banner)} />
            <Button variant="ghost" size="icon" onClick={() => onEdit(banner)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => onDelete(banner.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Banners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [form, setForm] = useState({
    title: "", subtitle: "", image_url: "", link_url: "",
    display_order: 0, is_active: true, recommended_width: 1920, recommended_height: 500,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => { fetchBanners(); }, []);

  const fetchBanners = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("banners").select("*").order("display_order", { ascending: true });
    if (error) toast.error("خطا در دریافت بنرها");
    else setBanners(data || []);
    setLoading(false);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = banners.findIndex((b) => b.id === active.id);
    const newIndex = banners.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(banners, oldIndex, newIndex);

    // Optimistic update
    setBanners(reordered);

    // Save new order to DB
    const updates = reordered.map((b, i) =>
      supabase.from("banners").update({ display_order: i }).eq("id", b.id)
    );
    const results = await Promise.all(updates);
    const hasError = results.some((r) => r.error);
    if (hasError) {
      toast.error("خطا در ذخیره ترتیب");
      fetchBanners();
    } else {
      toast.success("ترتیب بنرها ذخیره شد");
    }
  };

  const openCreateDialog = () => {
    setEditingBanner(null);
    setForm({ title: "", subtitle: "", image_url: "", link_url: "", display_order: banners.length, is_active: true, recommended_width: 1920, recommended_height: 500 });
    setPreviewUrl("");
    setDialogOpen(true);
  };

  const openEditDialog = (banner: Banner) => {
    setEditingBanner(banner);
    setForm({ title: banner.title, subtitle: banner.subtitle || "", image_url: banner.image_url, link_url: banner.link_url || "", display_order: banner.display_order, is_active: banner.is_active, recommended_width: banner.recommended_width, recommended_height: banner.recommended_height });
    setPreviewUrl(banner.image_url);
    setDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("فقط فایل‌های تصویری مجاز هستند"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("حداکثر حجم فایل ۵ مگابایت است"); return; }

    const img = new window.Image();
    img.onload = async () => {
      if (img.width < 1200) toast.warning(`عرض تصویر ${img.width}px است. حداقل عرض پیشنهادی ۱۲۰۰px می‌باشد.`);
      setUploading(true);
      const fileExt = file.name.split(".").pop();
      const fileName = `banner-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("banners").upload(fileName, file);
      if (uploadError) { toast.error("خطا در آپلود تصویر"); setUploading(false); return; }
      const { data: urlData } = supabase.storage.from("banners").getPublicUrl(fileName);
      setForm((prev) => ({ ...prev, image_url: urlData.publicUrl }));
      setPreviewUrl(urlData.publicUrl);
      toast.success(`تصویر آپلود شد (${img.width}×${img.height})`);
      setUploading(false);
    };
    img.src = URL.createObjectURL(file);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.image_url) { toast.error("عنوان و تصویر الزامی است"); return; }
    const payload = {
      title: form.title, subtitle: form.subtitle || null, image_url: form.image_url,
      link_url: form.link_url || null, display_order: form.display_order, is_active: form.is_active,
      recommended_width: form.recommended_width, recommended_height: form.recommended_height,
    };
    const { error } = editingBanner
      ? await supabase.from("banners").update(payload).eq("id", editingBanner.id)
      : await supabase.from("banners").insert(payload);
    if (error) { toast.error(editingBanner ? "خطا در ویرایش بنر" : "خطا در ایجاد بنر"); return; }
    toast.success(editingBanner ? "بنر ویرایش شد" : "بنر جدید ایجاد شد");
    setDialogOpen(false);
    fetchBanners();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این بنر مطمئن هستید؟")) return;
    const { error } = await supabase.from("banners").delete().eq("id", id);
    if (error) { toast.error("خطا در حذف بنر"); return; }
    toast.success("بنر حذف شد");
    fetchBanners();
  };

  const toggleActive = async (banner: Banner) => {
    const { error } = await supabase.from("banners").update({ is_active: !banner.is_active }).eq("id", banner.id);
    if (error) { toast.error("خطا در تغییر وضعیت"); return; }
    fetchBanners();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">مدیریت بنر و اسلایدر</h1>
            <p className="text-sm text-muted-foreground mt-1">
              بنرها را با کشیدن و رها کردن مرتب کنید. سایز پیشنهادی: ۱۹۲۰×۵۰۰ پیکسل
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}><Plus className="h-4 w-4 ml-2" />بنر جدید</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingBanner ? "ویرایش بنر" : "افزودن بنر جدید"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><Label>عنوان *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان بنر" /></div>
                  <div><Label>زیرعنوان</Label><Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="توضیح کوتاه" /></div>
                </div>
                <div><Label>لینک مقصد</Label><Input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} placeholder="/shop یا آدرس کامل" dir="ltr" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>عرض پیشنهادی (px)</Label><Input type="number" value={form.recommended_width} onChange={(e) => setForm({ ...form, recommended_width: parseInt(e.target.value) || 1920 })} /></div>
                  <div><Label>ارتفاع پیشنهادی (px)</Label><Input type="number" value={form.recommended_height} onChange={(e) => setForm({ ...form, recommended_height: parseInt(e.target.value) || 500 })} /></div>
                </div>
                <div>
                  <Label>تصویر بنر *</Label>
                  <p className="text-xs text-muted-foreground mb-2">سایز پیشنهادی: {form.recommended_width}×{form.recommended_height} پیکسل | حداکثر ۵ مگابایت</p>
                  <div className="border-2 border-dashed rounded-lg p-4 text-center">
                    {previewUrl ? (
                      <div className="space-y-2">
                        <img src={previewUrl} alt="پیش‌نمایش" className="max-h-48 mx-auto rounded object-cover" />
                        <label className="cursor-pointer"><Button variant="outline" size="sm" asChild><span><Upload className="h-4 w-4 ml-1" />تغییر تصویر</span></Button><input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} /></label>
                      </div>
                    ) : (
                      <label className="cursor-pointer block py-8">
                        <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">{uploading ? "در حال آپلود..." : "کلیک کنید یا تصویر را بکشید"}</p>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                      </label>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={form.is_active} onCheckedChange={(checked) => setForm({ ...form, is_active: checked })} />
                  <Label>فعال</Label>
                </div>
                <Button onClick={handleSubmit} className="w-full" disabled={uploading}>{editingBanner ? "ذخیره تغییرات" : "ایجاد بنر"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">در حال بارگذاری...</div>
        ) : banners.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">هیچ بنری تعریف نشده است</p>
              <Button onClick={openCreateDialog} variant="outline" className="mt-4"><Plus className="h-4 w-4 ml-2" />اولین بنر را بسازید</Button>
            </CardContent>
          </Card>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={banners.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              <div className="grid gap-4">
                {banners.map((banner) => (
                  <SortableBannerCard
                    key={banner.id}
                    banner={banner}
                    onEdit={openEditDialog}
                    onDelete={handleDelete}
                    onToggle={toggleActive}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </AdminLayout>
  );
};

export default Banners;
