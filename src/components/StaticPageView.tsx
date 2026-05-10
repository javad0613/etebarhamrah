import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  slug: string;
  fallbackTitle: string;
}

export const StaticPageView = ({ slug, fallbackTitle }: Props) => {
  const [page, setPage] = useState<{ title: string; content: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = `${fallbackTitle} | موب‌آنلاین`;
    supabase
      .from("site_pages")
      .select("title, content")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle()
      .then(({ data }) => {
        setPage(data as any);
        setLoading(false);
      });
  }, [slug, fallbackTitle]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container-custom py-8">
        <Card>
          <CardContent className="p-6 sm:p-10">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : page ? (
              <article className="max-w-none">
                <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-foreground">{page.title}</h1>
                <div className="text-muted-foreground leading-8 whitespace-pre-wrap">{page.content}</div>
              </article>
            ) : (
              <div className="text-center py-12">
                <h1 className="text-2xl font-bold mb-2">{fallbackTitle}</h1>
                <p className="text-muted-foreground">محتوایی برای نمایش وجود ندارد.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};
