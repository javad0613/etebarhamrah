import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Clock, Send, Instagram, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ContactInfo {
  phone?: string; email?: string; address?: string; working_hours?: string;
  instagram?: string; telegram?: string; whatsapp?: string; map_embed?: string;
}

const Contact = () => {
  const [info, setInfo] = useState<ContactInfo | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "تماس با ما | موب‌آنلاین";
    supabase.from("contact_info").select("*").limit(1).maybeSingle().then(({ data }) => setInfo(data as any));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error("نام و پیام الزامی است");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("contact_messages").insert({
      name: form.name, email: form.email || null, phone: form.phone || null,
      subject: form.subject || null, message: form.message,
    });
    setSubmitting(false);
    if (error) {
      toast.error("خطا در ارسال پیام");
    } else {
      toast.success("پیام شما با موفقیت ارسال شد");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container-custom py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">تماس با ما</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader><CardTitle className="text-lg">راه‌های ارتباطی</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              {info?.phone && (
                <div className="flex items-start gap-3"><Phone className="h-5 w-5 text-primary mt-0.5" /><div><p className="font-medium">تلفن</p><p className="text-muted-foreground">{info.phone}</p></div></div>
              )}
              {info?.email && (
                <div className="flex items-start gap-3"><Mail className="h-5 w-5 text-primary mt-0.5" /><div><p className="font-medium">ایمیل</p><p className="text-muted-foreground">{info.email}</p></div></div>
              )}
              {info?.address && (
                <div className="flex items-start gap-3"><MapPin className="h-5 w-5 text-primary mt-0.5" /><div><p className="font-medium">آدرس</p><p className="text-muted-foreground">{info.address}</p></div></div>
              )}
              {info?.working_hours && (
                <div className="flex items-start gap-3"><Clock className="h-5 w-5 text-primary mt-0.5" /><div><p className="font-medium">ساعات کاری</p><p className="text-muted-foreground">{info.working_hours}</p></div></div>
              )}
              {info?.instagram && (
                <div className="flex items-start gap-3"><Instagram className="h-5 w-5 text-primary mt-0.5" /><div><p className="font-medium">اینستاگرام</p><a href={`https://instagram.com/${info.instagram}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">@{info.instagram}</a></div></div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader><CardTitle className="text-lg">ارسال پیام</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="name">نام و نام خانوادگی *</Label><Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                  <div className="space-y-2"><Label htmlFor="phone">شماره تماس</Label><Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="email">ایمیل</Label><Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="subject">موضوع</Label><Input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="message">پیام شما *</Label><Textarea id="message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></div>
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <Send className="h-4 w-4 ml-2" />}
                  ارسال پیام
                </Button>
              </form>
            </CardContent>
          </Card>

          {info?.map_embed && (
            <Card className="lg:col-span-3">
              <CardContent className="p-0 overflow-hidden rounded-lg">
                <div className="aspect-video w-full" dangerouslySetInnerHTML={{ __html: info.map_embed }} />
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
