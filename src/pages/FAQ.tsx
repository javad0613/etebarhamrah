import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpCircle } from "lucide-react";

interface Faq { id: string; question: string; answer: string; category: string; }

const FAQ = () => {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "سوالات متداول | موب‌آنلاین";
    supabase
      .from("faqs")
      .select("id, question, answer, category")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .then(({ data }) => {
        setFaqs((data as any) || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container-custom py-8">
        <Card>
          <CardContent className="p-6 sm:p-10">
            <div className="flex items-center gap-3 mb-6">
              <HelpCircle className="h-7 w-7 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold">سوالات متداول</h1>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : faqs.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">سوالی ثبت نشده است.</p>
            ) : (
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((f) => (
                  <AccordionItem key={f.id} value={f.id}>
                    <AccordionTrigger className="text-right hover:no-underline font-medium">
                      {f.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-7 whitespace-pre-wrap">
                      {f.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default FAQ;
