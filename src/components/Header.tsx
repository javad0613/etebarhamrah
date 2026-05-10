import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {

  Search,

  ShoppingCart,

  User,

  Menu,

  Smartphone,

  Calculator,

  Loader2,

  ChevronDown,

  Grid3X3,

  X,

} from "lucide-react";import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { useDebounce } from "@/hooks/useDebounce";
import { supabase } from "@/integrations/supabase/client";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

interface SearchProduct {
  id: string;
  title: string;
  brand: string;
  base_price: number;
  images: string[];
}
interface Category {
  id: string;
  name: string;
  slug: string;
}
const Header = () => {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
const [showCategories, setShowCategories] = useState(false);
const [categories, setCategories] = useState<Category[]>([]);
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const searchRef = useRef<HTMLDivElement>(null);


  // Handle click outside to close search results
  useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
  if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
    setShowResults(false);
    setShowCategories(false);
  }
  
};
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
useEffect(() => {
  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug")
      .order("name", { ascending: true });

    if (error) {
      console.error("Categories error:", error);
      setCategories([]);
      return;
    }

    setCategories(data || []);
  };

  fetchCategories();
}, []);
  // Search products
  useEffect(() => {
    const searchProducts = async () => {
      if (!debouncedSearchTerm || debouncedSearchTerm.length < 2) {
        setSearchResults([]);
        setShowResults(false);
        return;
      }

      setIsSearching(true);
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id, title, brand, base_price, images")
          .or(`title.ilike.%${debouncedSearchTerm}%,brand.ilike.%${debouncedSearchTerm}%`)
          .gt("stock", 0)
          .limit(8);

        if (error) throw error;

        setSearchResults(data || []);
        setShowResults(true);
      } catch (error) {
        console.error("Search error:", error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    searchProducts();
  }, [debouncedSearchTerm]);

  const handleProductClick = (productId: string) => {
    setSearchTerm("");
    setShowResults(false);
    navigate(`/product/${productId}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm)}`);
      setShowResults(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Top Bar - hidden on mobile */}
      <div className="bg-primary text-primary-foreground hidden sm:block">
        <div className="container-custom py-2">
          <div className="flex items-center justify-between text-sm">
            <p>امکان خرید اقساطی تمام محصولات با سریع‌ترین تایید اعتبار</p>
            <div className="flex gap-4">
              <Link to="/about" className="hover:underline">درباره ما</Link>
              <Link to="/contact" className="hover:underline">تماس با ما</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container-custom py-3 sm:py-4">
        <div className="flex items-center gap-3 sm:gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2 text-lg sm:text-2xl font-bold text-primary flex-shrink-0">
            <Smartphone className="h-6 w-6 sm:h-8 sm:w-8" />
            <span className="hidden xs:inline">اعتبار همراه</span>
          </Link>

          {/* Search */}
          <div className="relative flex-1 max-w-xl" ref={searchRef}>
            <form onSubmit={handleSearchSubmit}>
              <Search className="absolute right-3 top-1/2 h-4 w-4 sm:h-5 sm:w-5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              {isSearching && (
                <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground animate-spin" />
              )}
              <Input
                type="search"
                placeholder="جستجو..."
                className="pr-9 sm:pr-10 pl-10 h-9 sm:h-10 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => searchTerm.length >= 2 && setShowResults(true)}
              />
            </form>

            {/* Search Results Dropdown */}
            {showResults && searchResults.length > 0 && (
              <Card className="absolute top-full mt-2 w-full z-50 max-h-[400px] overflow-y-auto shadow-lg">
                <CardContent className="p-0">
                  <div className="py-2">
                    {searchResults.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => handleProductClick(product.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-right"
                      >
                        <img
                          src={product.images?.[0] || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"}
                          alt={product.title}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{product.title}</p>
                          <p className="text-xs text-muted-foreground">{product.brand}</p>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-primary whitespace-nowrap">
                          {formatPrice(product.base_price)} تومان
                        </div>
                      </button>
                    ))}
                  </div>
                  {searchTerm && (
                    <div className="border-t p-2">
                      <Link
                        to={`/shop?search=${encodeURIComponent(searchTerm)}`}
                        onClick={() => setShowResults(false)}
                        className="block w-full text-center py-2 text-sm text-primary hover:bg-muted rounded transition-colors"
                      >
                        مشاهده همه نتایج برای "{searchTerm}"
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* No Results Message */}
            {showResults && searchTerm.length >= 2 && searchResults.length === 0 && !isSearching && (
              <Card className="absolute top-full mt-2 w-full z-50 shadow-lg">
                <CardContent className="p-4 text-center text-muted-foreground">
                  نتیجه‌ای برای "{searchTerm}" یافت نشد
                </CardContent>
              </Card>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 sm:h-10 sm:w-10" asChild>
              <Link to="/auth">
                <User className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10" asChild>
              <Link to="/cart">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -left-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs text-accent-foreground">
                    {totalItems}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>

        {/* Navigation - scrollable on mobile */}
        <nav className="mt-3 sm:mt-4 border-t pt-3 sm:pt-4">
  {/* Desktop Menu */}
  <div className="hidden md:flex items-center gap-3">
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowCategories((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl border bg-background px-4 py-2 text-sm font-semibold hover:bg-muted transition-colors"
      >
        <Grid3X3 className="h-4 w-4" />
        <span>دسته‌بندی‌ها</span>
        <ChevronDown className="h-4 w-4" />
      </button>

      {showCategories && (
        <div className="absolute right-0 top-full mt-2 z-[999] w-64 rounded-2xl border bg-background shadow-xl overflow-hidden">
          <div className="p-2">
            {categories.length === 0 ? (
              <div className="px-4 py-3 text-sm text-muted-foreground">
                دسته‌بندی‌ای ثبت نشده است
              </div>
            ) : (
              categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/shop?category=${category.slug}`}
                  onClick={() => setShowCategories(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-muted transition-colors"
                >
                  {category.name}
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>

    <Link
      to="/shop"
      className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted hover:text-primary transition-colors"
    >
      فروشگاه
    </Link>

    <Link
      to="/credit"
      className="rounded-xl px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10 transition-colors"
    >
      اعتبار اقساطی
    </Link>

    <Link
      to="/credit-calculator"
      className="flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted hover:text-primary transition-colors"
    >
      <Calculator className="h-4 w-4" />
      محاسبه‌گر
    </Link>
  </div>

  {/* Mobile Menu Button */}
<div className="md:hidden flex flex-row-reverse justify-end">      <Button
  variant="outline"
  size="sm"
  onClick={() => setShowMobileMenu((prev) => !prev)}
  className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
>
  منو
  {showMobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
</Button>
  </div>

  {/* Mobile Menu */}
  {showMobileMenu && (
    <div className="md:hidden mt-3 rounded-2xl border bg-background shadow-lg p-3 space-y-2">
      <Link
        to="/shop"
        onClick={() => setShowMobileMenu(false)}
        className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-muted"
      >
        فروشگاه
      </Link>

      <Link
        to="/credit"
        onClick={() => setShowMobileMenu(false)}
        className="block rounded-xl px-4 py-3 text-sm font-medium text-accent hover:bg-accent/10"
      >
        اعتبار اقساطی
      </Link>

      <Link
        to="/credit-calculator"
        onClick={() => setShowMobileMenu(false)}
        className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium hover:bg-muted"
      >
        <Calculator className="h-4 w-4" />
        محاسبه‌گر
      </Link>

      <div className="border-t pt-2">
        <div className="px-4 py-2 text-xs font-bold text-muted-foreground">
          دسته‌بندی‌ها
        </div>

        {categories.length === 0 ? (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            دسته‌بندی‌ای ثبت نشده است
          </div>
        ) : (
          categories.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              onClick={() => setShowMobileMenu(false)}
              className="block rounded-xl px-4 py-3 text-sm hover:bg-muted"
            >
              {category.name}
            </Link>
          ))
        )}
      </div>
    </div>
  )}
</nav>
      </div>
    </header>
  );
};

export default Header;
