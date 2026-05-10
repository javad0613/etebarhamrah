import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

interface PageRow { id: string; slug: string; title: string; content: string; is_active: boolean; }

const SLUGS = [
  { slug: "about", label: "درباره ما" },
  { slug: "terms", label: "قوانین و مقررات" },
  { slug: "privacy", label: "حریم خصوصی" },
];

const SitePages = () => {
  const [pages, setPages] = useState<Record<string, PageRow>>({});
  const [loading, setLoading] = useState(true);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("site_pages").select("*").in("slug", SLUGS.map(s => s.slug));
    const map: Record<string, PageRow> = {};
    (data as any[] || []).forEach(p => { map[p.slug] = p; });
    // ensure entries exist
    for (const s of SLUGS) {
      if (!map[s.slug]) map[s.slug] = { id: "", slug: s.slug, title: s.label, content: "", is_active: true };
    }
    setPages(map);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = (slug: string, patch: Partial<PageRow>) => {
    setPages(p => ({ ...p, [slug]: { ...p[slug], ...patch } }));
  };

  const save = async (slug: string) => {
    setSavingSlug(slug);
    const row = pages[slug];
    const payload = { slug, title: row.title, content: row.content, is_active: row.is_active };
    const { error } = row.id
      ? await supabase.from("site_pages").update(payload).eq("id", row.id)
      : await supabase.from("site_pages").insert(payload);
    setSavingSlug(null);
    if (error) toast.error("خطا در ذخیره"); else { toast.success("ذخیره شد"); load(); }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">صفحات سایت</h1>
        <p className="text-muted-foreground text-sm">ویرایش محتوای صفحات درباره ما، قوانین و حریم خصوصی</p>
      </div>
      {loading ? <Loader2 className="animate-spin" /> : (
        <Tabs defaultValue="about">
          <TabsList>{SLUGS.map(s => <TabsTrigger key={s.slug} value={s.slug}>{s.label}</TabsTrigger>)}</TabsList>
          {SLUGS.map(s => {
            const p = pages[s.slug];
            return (
              <TabsContent key={s.slug} value={s.slug}>
                <Card>
                  <CardHeader><CardTitle>{s.label}</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2"><Label>عنوان</Label><Input value={p.title} onChange={e => update(s.slug, { title: e.target.value })} /></div>
                    <div className="space-y-2"><Label>محتوا (Markdown پشتیبانی نمی‌شود — متن خام)</Label><Textarea rows={18} value={p.content} onChange={e => update(s.slug, { content: e.target.value })} /></div>
                    <div className="flex items-center gap-3"><Switch checked={p.is_active} onCheckedChange={v => update(s.slug, { is_active: v })} /><Label>فعال</Label></div>
                    <Button onClick={() => save(s.slug)} disabled={savingSlug === s.slug}>
                      {savingSlug === s.slug ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <Save className="h-4 w-4 ml-2" />}
                      ذخیره
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </AdminLayout>
  );
};

export default SitePages;
