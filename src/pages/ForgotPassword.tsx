import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Mail, ArrowRight } from "lucide-react";
import { forgotPasswordSchema } from "@/lib/validations";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validatedData = forgotPasswordSchema.parse({ email });

      const { error } = await supabase.auth.resetPasswordForEmail(validatedData.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setEmailSent(true);
      toast.success("لینک بازیابی رمز عبور به ایمیل شما ارسال شد", { 
        style: { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" } 
      });
    } catch (error: any) {
      if (error.errors) {
        error.errors.forEach((err: any) => {
          toast.error(err.message, { 
            style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" } 
          });
        });
      } else {
        toast.error(error.message || "خطا در ارسال ایمیل", { 
          style: { background: "hsl(var(--destructive))", color: "hsl(var(--destructive-foreground))" } 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Mail className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl">بازیابی رمز عبور</CardTitle>
          <CardDescription>
            {emailSent
              ? "لینک بازیابی به ایمیل شما ارسال شد"
              : "ایمیل خود را وارد کنید"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {emailSent ? (
            <div className="space-y-4">
              <div className="p-4 bg-success/10 border border-success rounded-lg">
                <p className="text-sm text-center">
                  لینک بازیابی رمز عبور به ایمیل <strong>{email}</strong> ارسال شد.
                  لطفاً صندوق ورودی خود را بررسی کنید.
                </p>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  این لینک ۱۵ دقیقه اعتبار دارد.
                </p>
              </div>

              <Link to="/auth">
                <Button variant="outline" className="w-full">
                  <ArrowRight className="h-4 w-4 ml-2" />
                  بازگشت به صفحه ورود
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">ایمیل</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  لینک بازیابی به این ایمیل ارسال خواهد شد
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "در حال ارسال..." : "ارسال لینک بازیابی"}
              </Button>

              <Link to="/auth">
                <Button variant="ghost" className="w-full">
                  <ArrowRight className="h-4 w-4 ml-2" />
                  بازگشت به صفحه ورود
                </Button>
              </Link>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;
