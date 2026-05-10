import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CreditCard, Wallet } from "lucide-react";

interface PaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectMethod: (method: "cash" | "installment") => void;
}

export const PaymentMethodDialog = ({ open, onOpenChange, onSelectMethod }: PaymentMethodDialogProps) => {
  const [method, setMethod] = useState<"cash" | "installment">("cash");

  const handleContinue = () => {
    onSelectMethod(method);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>انتخاب روش پرداخت</DialogTitle>
          <DialogDescription>
            لطفاً نوع پرداخت خود را انتخاب کنید
          </DialogDescription>
        </DialogHeader>
        
        <RadioGroup value={method} onValueChange={(value) => setMethod(value as "cash" | "installment")}>
          <div className="space-y-4">
            <div
              className={`flex items-start space-x-3 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${
                method === "cash"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
              onClick={() => setMethod("cash")}
            >
              <RadioGroupItem value="cash" id="cash" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer">
                  <Wallet className="h-5 w-5 text-primary" />
                  <span className="font-semibold">پرداخت نقدی</span>
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  پرداخت کامل مبلغ در هنگام خرید
                </p>
              </div>
            </div>

            <div
              className={`flex items-start space-x-3 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${
                method === "installment"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
              onClick={() => setMethod("installment")}
            >
              <RadioGroupItem value="installment" id="installment" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="installment" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <span className="font-semibold">پرداخت اقساطی</span>
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  خرید به صورت اقساطی با اعتبار بانکی
                </p>
              </div>
            </div>
          </div>
        </RadioGroup>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            انصراف
          </Button>
          <Button onClick={handleContinue} className="flex-1">
            ادامه
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
