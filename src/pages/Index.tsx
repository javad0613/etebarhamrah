import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSlider from "@/components/HeroSlider";
import StoriesBar from "@/components/StoriesBar";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Smartphone, Headphones, Watch, Zap, Shield, Truck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  title: string;
  brand: string;
  base_price: number;
  discount_percentage: number;
  images: string[];
  rating: number;
  installment_available: boolean;
}


const categories = [
  { name: "گوشی موبایل", icon: Smartphone, link: "/shop?category=mobile" },
  { name: "هدفون", icon: Headphones, link: "/shop?category=audio" },
  { name: "ساعت هوشمند", icon: Watch, link: "/shop?category=smartwatch" },
  { name: "لوازم جانبی", icon: Zap, link: "/shop?category=accessories" },
];

const Index = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("is_featured", true)
      .limit(8);

    setProducts(data || []);
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="container-custom mt-4 sm:mt-6">
          <HeroSlider />
        </section>

        {/* Stories */}
        <section className="container-custom mt-6 sm:mt-8">
          <StoriesBar />
        </section>

        {/* Categories */}
        <section className="container-custom mt-8 sm:mt-12">
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={category.link}
                className="flex flex-col items-center gap-1.5 sm:gap-3 p-3 sm:p-6 rounded-xl sm:rounded-2xl bg-card hover:bg-accent/10 transition-colors card-hover"
              >
                <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <category.icon className="h-5 w-5 sm:h-8 sm:w-8 text-primary" />
                </div>
                <span className="font-medium text-center text-xs sm:text-base">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="container-custom mt-8 sm:mt-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
            <div className="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-card">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-sm sm:text-base mb-0.5 sm:mb-1">ضمانت اصل بودن کالا</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">تضمین اصالت تمام محصولات</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-card">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Truck className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm sm:text-base mb-0.5 sm:mb-1">ارسال سریع</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">ارسال به سراسر کشور</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-card">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold text-sm sm:text-base mb-0.5 sm:mb-1">خرید اقساطی</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">امکان خرید بدون پیش‌پرداخت</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="container-custom mt-10 sm:mt-16">
          <div className="flex items-center justify-between mb-4 sm:mb-8">
            <h2 className="text-xl sm:text-3xl font-bold">محصولات پیشنهادی</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/shop">مشاهده همه</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                brand={product.brand}
                price={product.base_price * (1 - product.discount_percentage / 100)}
                originalPrice={product.discount_percentage > 0 ? product.base_price : undefined}
                image={product.images?.[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop"}
                rating={product.rating}
                installmentAvailable={product.installment_available}
                discount={product.discount_percentage}
              />
            ))}
          </div>
        </section>

        {/* Credit Banner */}
        <section className="container-custom mt-10 sm:mt-16">
          <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-6 sm:p-12">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-4">
                خرید اقساطی بدون پیش‌پرداخت
              </h2>
              <p className="text-sm sm:text-lg mb-4 sm:mb-6 text-primary-foreground/90">
                با سریع‌ترین تایید اعتبار، محصول مورد نظر خود را به صورت اقساطی خریداری کنید
              </p>
              <Button size="sm" className="bg-accent hover:bg-accent/90 sm:h-11 sm:px-8 sm:text-base" asChild>
                <Link to="/credit">درخواست اعتبار</Link>
              </Button>
            </div>
            <div className="absolute left-0 top-0 h-full w-1/3 opacity-20 hidden sm:block">
              <img
                src="https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=600&h=400&fit=crop"
                alt="Credit"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Best Sellers */}
        <section className="container-custom mt-10 sm:mt-16">
          <div className="flex items-center justify-between mb-4 sm:mb-8">
            <h2 className="text-xl sm:text-3xl font-bold">پرفروش‌ترین‌ها</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/shop?sort=bestseller">مشاهده همه</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.slice(4, 8).map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                brand={product.brand}
                price={product.base_price * (1 - product.discount_percentage / 100)}
                originalPrice={product.discount_percentage > 0 ? product.base_price : undefined}
                image={product.images?.[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop"}
                rating={product.rating}
                installmentAvailable={product.installment_available}
                discount={product.discount_percentage}
              />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
