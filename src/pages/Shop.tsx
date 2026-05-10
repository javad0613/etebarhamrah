import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SlidersHorizontal, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";

interface Product {
  id: string;
  title: string;
  brand: string;
  base_price: number;
  discount_percentage?: number;
  images: string[];
  rating: number;
  installment_available: boolean;
  stock: number;
}

const Shop = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [brands, setBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 100000000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [sortBy, setSortBy] = useState("newest");
  const [installmentOnly, setInstallmentOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Get search term from URL on mount
  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch) {
      setSearchTerm(urlSearch);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setSearching(true);
    filterProducts();
    setSearching(false);
  }, [products, selectedBrands, priceRange, debouncedSearchTerm, sortBy, installmentOnly]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .gt("stock", 0)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setProducts(data || []);
      
      const uniqueBrands = [...new Set(data?.map(p => p.brand) || [])];
      setBrands(uniqueBrands);
    } catch (error: any) {
      toast.error("خطا در بارگذاری محصولات");
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    if (debouncedSearchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
          p.brand.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      );
    }

    if (selectedBrands.length > 0) {
      filtered = filtered.filter((p) => selectedBrands.includes(p.brand));
    }

    filtered = filtered.filter(
      (p) => p.base_price >= priceRange[0] && p.base_price <= priceRange[1]
    );

    if (installmentOnly) {
      filtered = filtered.filter((p) => p.installment_available);
    }

    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.base_price - b.base_price);
        break;
      case "price-high":
        filtered.sort((a, b) => b.base_price - a.base_price);
        break;
      case "popular":
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setPriceRange([0, 100000000]);
    setInstallmentOnly(false);
    setSearchTerm("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container-custom py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-6">
          <a href="/" className="hover:text-primary">خانه</a>
          {" / "}
          <span>فروشگاه</span>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="جستجوی زنده محصولات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
            {searchTerm && (
              <div className="absolute left-3 top-3 text-xs text-muted-foreground">
                {searching ? "در حال جستجو..." : `${filteredProducts.length} نتیجه`}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className="w-64 flex-shrink-0 hidden lg:block">
            <div className="sticky top-24">
              <div className="flex items-center gap-2 mb-6">
                <SlidersHorizontal className="h-5 w-5" />
                <h2 className="text-lg font-semibold">فیلترها</h2>
              </div>

              {/* Brand Filter */}
              <div className="mb-8">
                <h3 className="font-medium mb-4">برند</h3>
                <div className="space-y-3">
                  {brands.map((brand) => (
                    <div key={brand} className="flex items-center gap-2">
                      <Checkbox
                        id={brand}
                        checked={selectedBrands.includes(brand)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedBrands([...selectedBrands, brand]);
                          } else {
                            setSelectedBrands(selectedBrands.filter((b) => b !== brand));
                          }
                        }}
                      />
                      <Label htmlFor={brand} className="cursor-pointer">
                        {brand}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="mb-8">
                <h3 className="font-medium mb-4">محدوده قیمت (تومان)</h3>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={100000000}
                  step={1000000}
                  className="mb-4"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{(priceRange[0] / 1000000).toFixed(0)} میلیون</span>
                  <span>{(priceRange[1] / 1000000).toFixed(0)} میلیون</span>
                </div>
              </div>

              {/* Installment Filter */}
              <div className="mb-8">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="installment"
                    checked={installmentOnly}
                    onCheckedChange={(checked) => setInstallmentOnly(!!checked)}
                  />
                  <Label htmlFor="installment" className="cursor-pointer">
                    فقط کالاهای اقساطی
                  </Label>
                </div>
              </div>

              <Button className="w-full" variant="outline" onClick={clearFilters}>
                حذف فیلترها
              </Button>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Sort & View Options */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                نمایش {filteredProducts.length} محصول
              </p>
              <div className="flex items-center gap-4">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="مرتب‌سازی" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">جدیدترین</SelectItem>
                    <SelectItem value="price-low">ارزان‌ترین</SelectItem>
                    <SelectItem value="price-high">گران‌ترین</SelectItem>
                    <SelectItem value="popular">محبوب‌ترین</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Products */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))
              ) : currentProducts.length === 0 ? (
                <div className="col-span-3 text-center py-12 text-muted-foreground">
                  {searchTerm ? `نتیجه‌ای برای "${searchTerm}" یافت نشد` : "محصولی یافت نشد"}
                </div>
              ) : (
                currentProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    title={product.title}
                    brand={product.brand}
                    price={product.base_price}
                    originalPrice={
                      product.discount_percentage
                        ? product.base_price / (1 - product.discount_percentage / 100)
                        : undefined
                    }
                    image={product.images?.[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"}
                    rating={product.rating}
                    installmentAvailable={product.installment_available}
                    discount={product.discount_percentage}
                  />
                ))
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <Button 
                  variant="outline" 
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  قبلی
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button 
                  variant="outline" 
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  بعدی
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Shop;
