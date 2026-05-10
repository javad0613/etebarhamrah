import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import heroBanner1 from "@/assets/hero-banner-1.jpg";
import heroBanner2 from "@/assets/hero-banner-2.jpg";

interface BannerSlide {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
}

const fallbackSlides: BannerSlide[] = [
  { id: "1", image_url: heroBanner1, title: "جدیدترین گوشی‌های هوشمند", subtitle: "با بهترین قیمت و امکان خرید اقساطی", link_url: "/shop" },
  { id: "2", image_url: heroBanner2, title: "لوازم جانبی پرمیوم", subtitle: "کیفیت برتر با قیمت مناسب", link_url: "/shop?category=accessories" },
];

const HeroSlider = () => {
  const [slides, setSlides] = useState<BannerSlide[]>(fallbackSlides);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchBanners = async () => {
      const { data } = await supabase
        .from("banners")
        .select("id, title, subtitle, image_url, link_url")
        .eq("is_active", true)
        .order("display_order", { ascending: true });

      if (data && data.length > 0) {
        setSlides(data);
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  if (slides.length === 0) return null;

return (
  <div className="relative h-[240px] sm:h-[320px] md:h-[430px] lg:h-[520px] overflow-hidden rounded-xl sm:rounded-2xl shadow-lg">
    {slides.map((slide, index) => (
      <div
        key={slide.id}
        className={`absolute inset-0 transition-opacity duration-500 ${
          index === currentSlide ? "opacity-100" : "opacity-0"
        }`}
      >
        <img
          src={slide.image_url}
          alt={slide.title}
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/25" />

        <div className="absolute inset-0 flex items-center justify-end p-4 sm:p-8 md:p-12">
          <div className="w-full max-w-[92%] sm:max-w-md md:max-w-xl rounded-2xl bg-white/90 p-4 sm:p-6 md:p-8 shadow-2xl backdrop-blur-md border border-white/60 text-right">
            <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight mb-2 sm:mb-4 text-foreground">
              {slide.title}
            </h2>

            {slide.subtitle && (
              <p className="text-sm sm:text-base md:text-lg lg:text-xl leading-7 sm:leading-8 text-muted-foreground mb-4 sm:mb-6">
                {slide.subtitle}
              </p>
            )}

            {slide.link_url && (
              <Button
                size="sm"
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold rounded-xl md:h-11 md:px-8 md:text-base"
                asChild
              >
                <a href={slide.link_url}>مشاهده محصولات</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    ))}

    {slides.length > 1 && (
      <>
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-white/85 backdrop-blur hover:bg-white h-9 w-9 sm:h-11 sm:w-11 rounded-full shadow-md"
          onClick={prevSlide}
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-white/85 backdrop-blur hover:bg-white h-9 w-9 sm:h-11 sm:w-11 rounded-full shadow-md"
          onClick={nextSlide}
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
        </Button>

        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all shadow ${
                index === currentSlide
                  ? "w-8 bg-primary"
                  : "w-2 bg-white/70"
              }`}
            />
          ))}
        </div>
      </>
    )}
  </div>
);
};

export default HeroSlider;
