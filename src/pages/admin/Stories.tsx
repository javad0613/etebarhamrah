import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { Plus, Edit, Trash } from "lucide-react";
import { toast } from "sonner";

interface Story {
  id: string;
  title: string;
  image_url: string;
  content: string;
  link_url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

const Stories = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [content, setContent] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .order("display_order", { ascending: true });

      if (error) throw error;
      setStories(data || []);
    } catch (error: any) {
      toast.error("خطا در بارگذاری استوری‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (story?: Story) => {
    if (story) {
      setEditingStory(story);
      setTitle(story.title);
      setImageUrl(story.image_url);
      setContent(story.content);
      setLinkUrl(story.link_url || "");
      setDisplayOrder(story.display_order.toString());
      setIsActive(story.is_active);
    } else {
      setEditingStory(null);
      setTitle("");
      setImageUrl("");
      setContent("");
      setLinkUrl("");
      setDisplayOrder("0");
      setIsActive(true);
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!title || !imageUrl || !content) {
      toast.error("لطفاً تمام فیلدهای ضروری را پر کنید");
      return;
    }

    try {
      const storyData = {
        title,
        image_url: imageUrl,
        content,
        link_url: linkUrl,
        display_order: parseInt(displayOrder),
        is_active: isActive,
      };

      if (editingStory) {
        const { error } = await supabase
          .from("stories")
          .update(storyData)
          .eq("id", editingStory.id);

        if (error) throw error;
        toast.success("استوری به‌روزرسانی شد");
      } else {
        const { error } = await supabase.from("stories").insert([storyData]);

        if (error) throw error;
        toast.success("استوری اضافه شد");
      }

      fetchStories();
      setDialogOpen(false);
    } catch (error: any) {
      toast.error("خطا در ذخیره استوری");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این استوری اطمینان دارید؟")) return;

    try {
      const { error } = await supabase.from("stories").delete().eq("id", id);

      if (error) throw error;

      toast.success("استوری حذف شد");
      fetchStories();
    } catch (error: any) {
      toast.error("خطا در حذف استوری");
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("stories")
        .update({ is_active: !currentStatus })
        .eq("id", id);

      if (error) throw error;

      toast.success("وضعیت استوری تغییر کرد");
      fetchStories();
    } catch (error: any) {
      toast.error("خطا در تغییر وضعیت");
    }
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">مدیریت استوری‌ها</h1>
            <p className="text-muted-foreground">استوری‌های صفحه اصلی را مدیریت کنید</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 ml-2" />
            افزودن استوری
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>تصویر</TableHead>
                  <TableHead>عنوان</TableHead>
                  <TableHead>محتوا</TableHead>
                  <TableHead>ترتیب</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      استوری‌ای یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  stories.map((story) => (
                    <TableRow key={story.id}>
                      <TableCell>
                        <img
                          src={story.image_url}
                          alt={story.title}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      </TableCell>
                      <TableCell className="font-medium">{story.title}</TableCell>
                      <TableCell className="max-w-xs truncate">{story.content}</TableCell>
                      <TableCell>{story.display_order}</TableCell>
                      <TableCell>
                        <Switch
                          checked={story.is_active}
                          onCheckedChange={() =>
                            toggleActive(story.id, story.is_active)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(story)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(story.id)}
                          >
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

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingStory ? "ویرایش استوری" : "افزودن استوری جدید"}
              </DialogTitle>
              <DialogDescription>
                اطلاعات استوری را وارد کنید
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>عنوان *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="تخفیف ویژه"
                />
              </div>

              <div className="space-y-2">
                <Label>URL تصویر *</Label>
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-2">
                <Label>محتوا *</Label>
                <Input
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="توضیح کوتاه برای استوری"
                />
              </div>

              <div className="space-y-2">
                <Label>لینک (اختیاری)</Label>
                <Input
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="/shop?category=..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>ترتیب نمایش</Label>
                  <Input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="active"
                    checked={isActive}
                    onCheckedChange={setIsActive}
                  />
                  <Label htmlFor="active">فعال</Label>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  انصراف
                </Button>
                <Button onClick={handleSave}>
                  {editingStory ? "به‌روزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default Stories;
