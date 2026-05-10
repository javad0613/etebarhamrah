import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MapPin, CreditCard, Banknote } from "lucide-react";
import { checkoutSchema } from "@/lib/validations";

interface Address {
  id: string;
  province: string;
  city: string;
  full_address: string;
  postal_code: string;
  is_default: boolean;
}

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "installment">("cash");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkUser();
    fetchAddresses();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("لطفاً ابتدا وارد حساب کاربری شوید");
      navigate("/auth");
      return;
    }
    setUser(user);
  };

  const fetchAddresses = async () => {
    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .order("is_default", { ascending: false });

    if (!error && data) {
      setAddresses(data);
      const defaultAddr = data.find((a) => a.is_default);
      if (defaultAddr) {
        setSelectedAddress(defaultAddr.id);
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("لطفاً ابتدا وارد حساب کاربری شوید", { 
        style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" } 
      });
      return;
    }

    try {
      const validatedData = checkoutSchema.parse({
        address_id: selectedAddress,
        payment_method: paymentMethod,
        notes: notes || undefined,
      });

      if (validatedData.payment_method === "installment") {
        navigate("/credit");
        return;
      }

      setLoading(true);

      const orderNumber = `ORD-${Date.now()}`;

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          order_number: orderNumber,
          total_amount: totalPrice,
          final_amount: totalPrice,
          shipping_address_id: validatedData.address_id,
          payment_method: "cash",
          notes: validatedData.notes || null,
          status: "pending",
          is_installment: false,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      clearCart();
      toast.success("سفارش شما با موفقیت ثبت شد", { 
        style: { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" } 
      });
      navigate("/profile?tab=orders");
    } catch (error: any) {
      if (error.errors) {
        error.errors.forEach((err: any) => {
          toast.error(err.message, { 
            style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" } 
          });
        });
      } else {
        toast.error(error.message || "خطا در ثبت سفارش", { 
          style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" } 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container-custom py-8">
        <h1 className="text-3xl font-bold mb-8">تکمیل خرید</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Address Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  آدرس تحویل
                </CardTitle>
              </CardHeader>
              <CardContent>
                {addresses.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      آدرسی ثبت نشده است
                    </p>
                    <Button asChild>
                      <a href="/profile?tab=addresses">افزودن آدرس</a>
                    </Button>
                  </div>
                ) : (
                  <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
                    <div className="space-y-3">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className="flex items-start gap-3 p-4 border rounded-lg"
                        >
                          <RadioGroupItem value={address.id} id={address.id} />
                          <Label htmlFor={address.id} className="flex-1 cursor-pointer">
                            <div className="font-medium mb-1">
                              {address.city}, {address.province}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {address.full_address}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              کد پستی: {address.postal_code}
                            </p>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  روش پرداخت
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 border rounded-lg">
                      <RadioGroupItem value="cash" id="cash" />
                      <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Banknote className="h-5 w-5" />
                        <span>پرداخت نقدی</span>
                      </Label>
                    </div>
                    <div className="flex items-center gap-3 p-4 border rounded-lg">
                      <RadioGroupItem value="installment" id="installment" />
                      <Label htmlFor="installment" className="flex items-center gap-2 cursor-pointer flex-1">
                        <CreditCard className="h-5 w-5" />
                        <span>پرداخت اقساطی</span>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle>یادداشت سفارش (اختیاری)</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="توضیحات اضافی..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>خلاصه سفارش</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.title} × {item.quantity}
                      </span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">جمع کل</span>
                    <span className="font-semibold">{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">هزینه ارسال</span>
                    <span className="text-success font-semibold">رایگان</span>
                  </div>
                </div>

                <div className="flex justify-between text-lg font-bold border-t pt-4">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{formatPrice(totalPrice)} تومان</span>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={loading || !selectedAddress}
                >
                  {loading ? "در حال پردازش..." : "ثبت سفارش"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
