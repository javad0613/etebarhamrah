import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Heart, Truck, Shield, CreditCard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";

const Product = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [product, setProduct] = useState<any>(null);
  const [variants, setVariants] = useState<any[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchProduct();
      fetchRelatedProducts();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data: productData, error: productError } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (productError) throw productError;
      setProduct(productData);

      const { data: variantsData } = await supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", id);

      setVariants(variantsData || []);
      if (variantsData && variantsData.length > 0) {
        setSelectedVariant(variantsData[0].id);
      }
    } catch (error) {
      toast.error("خطا در بارگذاری محصول");
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async () => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .neq("id", id)
      .limit(4);
    setRelatedProducts(data || []);
  };

  const handleAddToCart = () => {
    if (!product) return;
    const variant = variants.find(v => v.id === selectedVariant);
    const price = product.base_price + (variant?.price_adjustment || 0);
    addToCart({
      product_id: product.id,
      title: product.title,
      brand: product.brand,
      price,
      image: product.images?.[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9",
      variant_id: variant?.id,
      variant_name: variant ? `${variant.name}: ${variant.value}` : undefined,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container-custom py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">محصول یافت نشد</h2>
          <Button asChild><Link to="/shop">بازگشت به فروشگاه</Link></Button>
        </div>
        <Footer />
      </div>
    );
  }

  const currentVariant = variants.find(v => v.id === selectedVariant);
  const finalPrice = product.base_price + (currentVariant?.price_adjustment || 0);
  const originalPrice = product.discount_percentage ? finalPrice / (1 - product.discount_percentage / 100) : null;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container-custom py-8">
        <div className="text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">خانه</Link>
          {" / "}
          <Link to="/shop" className="hover:text-primary">فروشگاه</Link>
          {" / "}
          <span>{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-muted mb-4">
              <img src={product.images?.[selectedImage] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"} alt={product.title} className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              {(product.images || []).slice(0, 3).map((image: string, index: number) => (
                <button key={index} onClick={() => setSelectedImage(index)} className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === index ? "border-primary" : "border-transparent"}`}>
                  <img src={image} alt={`${product.title} ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-success">{product.stock > 0 ? "موجود در انبار" : "ناموجود"}</Badge>
              {product.stock > 0 && <Badge variant="outline">ارسال فوری</Badge>}
            </div>
            <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
                <span className="font-semibold">{product.rating || 0}</span>
                <span className="text-sm text-muted-foreground">({product.review_count || 0} نظر)</span>
              </div>
              <span className="text-muted-foreground">برند: {product.brand}</span>
            </div>

            <div className="bg-muted p-6 rounded-2xl mb-6">
              {originalPrice && <p className="text-sm text-muted-foreground line-through mb-1">{formatPrice(originalPrice)} تومان</p>}
              <p className="text-3xl font-bold mb-4">{formatPrice(finalPrice)} <span className="text-lg">تومان</span></p>
              {product.installment_available && (
                <div className="flex items-center gap-2 text-sm text-success">
                  <CreditCard className="h-4 w-4" />
                  <span>امکان خرید اقساطی: ماهانه از {formatPrice(Math.floor(finalPrice / 12))} تومان</span>
                </div>
              )}
            </div>

            {variants.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-3">انتخاب {variants[0]?.name}:</h3>
                <div className="flex gap-2 flex-wrap">
                  {variants.map((variant) => (
                    <button key={variant.id} onClick={() => setSelectedVariant(variant.id)} className={`px-4 py-2 rounded-lg border-2 transition-colors ${selectedVariant === variant.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>
                      {variant.value}
                      {variant.price_adjustment !== 0 && <span className="text-xs mr-1">({variant.price_adjustment > 0 ? '+' : ''}{formatPrice(variant.price_adjustment)})</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 mb-6">
              <Button size="lg" className="flex-1 bg-accent hover:bg-accent/90" onClick={handleAddToCart} disabled={product.stock === 0}>
                <ShoppingCart className="ml-2 h-5 w-5" />افزودن به سبد خرید
              </Button>
              <Button size="lg" variant="outline"><Heart className="h-5 w-5" /></Button>
            </div>

            {product.installment_available && (
              <Button size="lg" variant="default" className="w-full" asChild><Link to="/credit">خرید اقساطی</Link></Button>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm"><Shield className="h-5 w-5 text-success" /><span>گارانتی ۱۸ ماهه</span></div>
              <div className="flex items-center gap-3 text-sm"><Truck className="h-5 w-5 text-primary" /><span>ارسال رایگان به سراسر کشور</span></div>
              <div className="flex items-center gap-3 text-sm"><CreditCard className="h-5 w-5 text-accent" /><span>امکان خرید اقساطی</span></div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="specs" className="mb-16">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="specs">مشخصات فنی</TabsTrigger>
            <TabsTrigger value="reviews">نظرات کاربران</TabsTrigger>
            <TabsTrigger value="description">توضیحات</TabsTrigger>
          </TabsList>
          <TabsContent value="specs" className="mt-6">
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-6">مشخصات فنی</h3>
              <div className="space-y-3">
                {product.specs && typeof product.specs === 'object' ? Object.entries(product.specs).map(([key, value], index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
                    <span className="text-muted-foreground">{key}</span>
                    <span className="font-medium">{String(value)}</span>
                  </div>
                )) : <p className="text-muted-foreground text-center py-4">مشخصات فنی در دسترس نیست</p>}
              </div>
            </div>
          </TabsContent>
          <TabsContent value="reviews" className="mt-6">
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-6">نظرات کاربران</h3>
              <p className="text-muted-foreground text-center py-8">هنوز نظری ثبت نشده است. اولین نفری باشید که نظر می‌دهد!</p>
            </div>
          </TabsContent>
          <TabsContent value="description" className="mt-6">
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-4">توضیحات محصول</h3>
              <p className="text-muted-foreground leading-relaxed">{product.description || "توضیحاتی برای این محصول ثبت نشده است."}</p>
            </div>
          </TabsContent>
        </Tabs>

        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">محصولات مرتبط</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((prod) => (
                <ProductCard key={prod.id} id={prod.id} title={prod.title} brand={prod.brand} price={prod.base_price} image={prod.images?.[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"} rating={prod.rating} installmentAvailable={prod.installment_available} />
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Product;
