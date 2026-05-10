import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Faq { id: string; question: string; answer: string; category: string; display_order: number; is_active: boolean; }

const empty: Omit<Faq, "id"> = { question: "", answer: "", category: "general", display_order: 0, is_active: true };

const FAQs = () => {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [form, setForm] = useState(empty);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("faqs").select("*").order("display_order");
    setFaqs((data as any) || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (f: Faq) => { setEditing(f); setForm(f); setOpen(true); };

  const save = async () => {
    if (!form.question.trim() || !form.answer.trim()) { toast.error("سوال و پاسخ الزامی است"); return; }
    const { error } = editing
      ? await supabase.from("faqs").update(form).eq("id", editing.id)
      : await supabase.from("faqs").insert(form);
    if (error) toast.error("خطا در ذخیره"); else { toast.success("ذخیره شد"); setOpen(false); load(); }
  };

  const del = async (id: string) => {
    if (!confirm("حذف شود؟")) return;
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) toast.error("خطا"); else { toast.success("حذف شد"); load(); }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">سوالات متداول</h1></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 ml-2" /> سوال جدید</Button>
      </div>
      {loading ? <Loader2 className="animate-spin" /> : (
        <div className="space-y-3">
          {faqs.length === 0 && <p className="text-muted-foreground">سوالی ثبت نشده.</p>}
          {faqs.map(f => (
            <Card key={f.id}>
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-muted-foreground">#{f.display_order} • {f.category}</span>
                    {!f.is_active && <span className="text-xs bg-muted px-2 py-0.5 rounded">غیرفعال</span>}
                  </div>
                  <p className="font-semibold">{f.question}</p>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{f.answer}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(f)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => del(f.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? "ویرایش" : "سوال جدید"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>سوال</Label><Input value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} /></div>
            <div className="space-y-2"><Label>پاسخ</Label><Textarea rows={6} value={form.answer} onChange={e => setForm({ ...form, answer: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>دسته</Label><Input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></div>
              <div className="space-y-2"><Label>ترتیب</Label><Input type="number" value={form.display_order} onChange={e => setForm({ ...form, display_order: Number(e.target.value) })} /></div>
            </div>
            <div className="flex items-center gap-3"><Switch checked={form.is_active} onCheckedChange={v => setForm({ ...form, is_active: v })} /><Label>فعال</Label></div>
          </div>
          <DialogFooter><Button onClick={save}>ذخیره</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default FAQs;
