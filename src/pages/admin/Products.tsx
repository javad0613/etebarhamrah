import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Search, Plus, Edit, Trash, Upload, X, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface Product {
  id: string;
  title: string;
  brand: string;
  base_price: number;
  stock: number;
  installment_available: boolean;
  is_featured: boolean;
  created_at: string;
  category_id: string | null;
  images: string[] | null;
}

interface Category {
  id: string;
  name: string;
}

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string>("none");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setProducts(data || []);
    } catch {
      toast.error("خطا در بارگذاری محصولات");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    const { data } = await supabase.from("categories").select("id, name").eq("is_active", true).order("display_order");
    setCategories(data || []);
  };

  const filterProducts = () => {
    let filtered = products;
    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.brand.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredProducts(filtered);
  };

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setTitle(product.title);
      setBrand(product.brand);
      setPrice(product.base_price.toString());
      setStock(product.stock.toString());
      setCategoryId(product.category_id || "none");
      setExistingImages(product.images || []);
    } else {
      setEditingProduct(null);
      setTitle(""); setBrand(""); setPrice(""); setStock(""); setDescription("");
      setCategoryId("none");
      setExistingImages([]);
    }
    setImageFiles([]);
    setDialogOpen(true);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalImages = existingImages.length + imageFiles.length + files.length;
    if (totalImages > 5) {
      toast.error("حداکثر ۵ عکس مجاز است");
      return;
    }
    // Validate file types
    const valid = files.every(f => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type));
    if (!valid) {
      toast.error("فقط فایل‌های JPG، PNG و WebP مجاز هستند");
      return;
    }
    setImageFiles(prev => [...prev, ...files]);
  };

  const removeNewImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (url: string) => {
    setExistingImages(prev => prev.filter(u => u !== url));
  };

  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = [...existingImages];
    for (const file of imageFiles) {
      const ext = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { data, error } = await supabase.storage
        .from("product-images")
        .upload(fileName, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage
        .from("product-images")
        .getPublicUrl(data.path);
      urls.push(publicUrl);
    }
    return urls;
  };

  const handleSave = async () => {
    if (!title || !brand || !price) {
      toast.error("لطفاً تمام فیلدهای ضروری را پر کنید");
      return;
    }

    setUploading(true);
    try {
      const images = await uploadImages();
      const productData = {
        title,
        brand,
        slug: title.toLowerCase().replace(/\s+/g, "-"),
        base_price: parseFloat(price),
        stock: parseInt(stock) || 0,
        description,
        category_id: categoryId === "none" ? null : categoryId,
        images: images.length > 0 ? images : null,
      };

      if (editingProduct) {
        const { error } = await supabase.from("products").update(productData).eq("id", editingProduct.id);
        if (error) throw error;
        toast.success("محصول به‌روزرسانی شد");
      } else {
        const { error } = await supabase.from("products").insert([productData]);
        if (error) throw error;
        toast.success("محصول اضافه شد");
      }

      fetchProducts();
      setDialogOpen(false);
    } catch (error: any) {
      toast.error("خطا در ذخیره محصول");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این محصول اطمینان دارید؟")) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      toast.success("محصول حذف شد");
      fetchProducts();
    } catch {
      toast.error("خطا در حذف محصول");
    }
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("fa-IR").format(price);

  const getCategoryName = (catId: string | null) => {
    if (!catId) return "—";
    return categories.find(c => c.id === catId)?.name || "—";
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">مدیریت محصولات</h1>
            <p className="text-muted-foreground">افزودن و ویرایش محصولات</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 ml-2" />
            افزودن محصول
          </Button>
        </div>

        <Card>
          <CardHeader><CardTitle>جستجو</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="جستجو بر اساس نام یا برند..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>تصویر</TableHead>
                  <TableHead>نام محصول</TableHead>
                  <TableHead>برند</TableHead>
                  <TableHead>دسته‌بندی</TableHead>
                  <TableHead>قیمت (تومان)</TableHead>
                  <TableHead>موجودی</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      محصولی یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.title} className="w-12 h-12 rounded object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded bg-muted flex items-center justify-center">
                            <ImageIcon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{product.title}</TableCell>
                      <TableCell>{product.brand}</TableCell>
                      <TableCell>{getCategoryName(product.category_id)}</TableCell>
                      <TableCell className="font-medium">{formatPrice(product.base_price)}</TableCell>
                      <TableCell>
                        <Badge variant={product.stock > 0 ? "default" : "destructive"}>{product.stock}</Badge>
                      </TableCell>
                      <TableCell>
                        {product.is_featured && <Badge className="bg-accent">ویژه</Badge>}
                        {product.installment_available && <Badge className="bg-success mr-2">اقساطی</Badge>}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(product)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(product.id)}>
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "ویرایش محصول" : "افزودن محصول جدید"}</DialogTitle>
              <DialogDescription>اطلاعات محصول را وارد کنید</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>نام محصول *</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="گوشی موبایل..." />
                </div>
                <div className="space-y-2">
                  <Label>برند *</Label>
                  <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="سامسونگ، اپل..." />
                </div>
                <div className="space-y-2">
                  <Label>قیمت (تومان) *</Label>
                  <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="15000000" />
                </div>
                <div className="space-y-2">
                  <Label>موجودی</Label>
                  <Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="10" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>دسته‌بندی</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="انتخاب دسته‌بندی" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون دسته‌بندی</SelectItem>
                    {categories.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>توضیحات</Label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="توضیحات محصول..." rows={4} />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label>تصاویر محصول (حداکثر ۵ عکس)</Label>
                <div className="grid grid-cols-5 gap-3">
                  {existingImages.map((url, i) => (
                    <div key={`existing-${i}`} className="relative group aspect-square rounded-lg overflow-hidden border">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(url)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {imageFiles.map((file, i) => (
                    <div key={`new-${i}`} className="relative group aspect-square rounded-lg overflow-hidden border">
                      <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeNewImage(i)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {existingImages.length + imageFiles.length < 5 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                      <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                      <span className="text-xs text-muted-foreground">آپلود</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>انصراف</Button>
                <Button onClick={handleSave} disabled={uploading}>
                  {uploading ? "در حال آپلود..." : editingProduct ? "به‌روزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default Products;
