import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, Mail, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { formatPersianDateTime } from "@/lib/dateUtils";

interface Message { id: string; name: string; email: string | null; phone: string | null; subject: string | null; message: string; is_read: boolean; created_at: string; }
interface Info { id?: string; phone?: string; email?: string; address?: string; working_hours?: string; instagram?: string; telegram?: string; whatsapp?: string; map_embed?: string; }

const ContactMessages = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [info, setInfo] = useState<Info>({});
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);

  const load = async () => {
    setLoading(true);
    const [m, i] = await Promise.all([
      supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
      supabase.from("contact_info").select("*").limit(1).maybeSingle(),
    ]);
    setMessages((m.data as any) || []);
    setInfo((i.data as any) || {});
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await supabase.from("contact_messages").update({ is_read: true }).eq("id", id);
    load();
  };
  const del = async (id: string) => {
    if (!confirm("حذف شود؟")) return;
    await supabase.from("contact_messages").delete().eq("id", id);
    load();
  };

  const saveInfo = async () => {
    setSavingInfo(true);
    const payload = { ...info };
    delete (payload as any).id;
    const { error } = info.id
      ? await supabase.from("contact_info").update(payload).eq("id", info.id)
      : await supabase.from("contact_info").insert(payload);
    setSavingInfo(false);
    if (error) toast.error("خطا"); else { toast.success("ذخیره شد"); load(); }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">تماس با ما</h1>
      <Tabs defaultValue="messages">
        <TabsList>
          <TabsTrigger value="messages">پیام‌ها {messages.filter(m => !m.is_read).length > 0 && <Badge className="mr-2">{messages.filter(m => !m.is_read).length}</Badge>}</TabsTrigger>
          <TabsTrigger value="info">اطلاعات تماس</TabsTrigger>
        </TabsList>

        <TabsContent value="messages">
          {loading ? <Loader2 className="animate-spin" /> : messages.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground"><Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />پیامی دریافت نشده است.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {messages.map(m => (
                <Card key={m.id} className={!m.is_read ? "border-primary/50" : ""}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{m.name}</p>
                          {!m.is_read && <Badge variant="default">جدید</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{formatPersianDateTime(m.created_at)}</p>
                      </div>
                      <div className="flex gap-1">
                        {!m.is_read && <Button size="icon" variant="ghost" onClick={() => markRead(m.id)}><CheckCircle2 className="h-4 w-4" /></Button>}
                        <Button size="icon" variant="ghost" onClick={() => del(m.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </div>
                    {m.subject && <p className="text-sm font-medium mb-1">موضوع: {m.subject}</p>}
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{m.message}</p>
                    <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
                      {m.phone && <span>📞 {m.phone}</span>}
                      {m.email && <span>✉️ {m.email}</span>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="info">
          <Card>
            <CardHeader><CardTitle>اطلاعات تماس عمومی</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>تلفن</Label><Input value={info.phone || ""} onChange={e => setInfo({ ...info, phone: e.target.value })} /></div>
                <div className="space-y-2"><Label>ایمیل</Label><Input value={info.email || ""} onChange={e => setInfo({ ...info, email: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>آدرس</Label><Textarea rows={2} value={info.address || ""} onChange={e => setInfo({ ...info, address: e.target.value })} /></div>
              <div className="space-y-2"><Label>ساعات کاری</Label><Input value={info.working_hours || ""} onChange={e => setInfo({ ...info, working_hours: e.target.value })} /></div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2"><Label>اینستاگرام</Label><Input value={info.instagram || ""} onChange={e => setInfo({ ...info, instagram: e.target.value })} /></div>
                <div className="space-y-2"><Label>تلگرام</Label><Input value={info.telegram || ""} onChange={e => setInfo({ ...info, telegram: e.target.value })} /></div>
                <div className="space-y-2"><Label>واتساپ</Label><Input value={info.whatsapp || ""} onChange={e => setInfo({ ...info, whatsapp: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>کد embed نقشه (iframe)</Label><Textarea rows={3} value={info.map_embed || ""} onChange={e => setInfo({ ...info, map_embed: e.target.value })} placeholder='<iframe src="..."></iframe>' /></div>
              <Button onClick={saveInfo} disabled={savingInfo}>
                {savingInfo ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <Save className="h-4 w-4 ml-2" />}
                ذخیره
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default ContactMessages;
