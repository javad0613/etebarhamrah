import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface InstallmentChartProps {
  amount: number;
  duration: number;
  feePercentage: number;
}

export const InstallmentChart = ({ amount, duration, feePercentage }: InstallmentChartProps) => {
  // محاسبه اقساط
  const totalInterest = (amount * feePercentage) / 100;
  const totalPayment = amount + totalInterest;
  const monthlyPayment = totalPayment / duration;
  
  // محاسبه اصل و سود هر قسط
  const principalPerMonth = amount / duration;
  const interestPerMonth = totalInterest / duration;
  
  // ایجاد داده‌های نمودار
  const chartData = Array.from({ length: duration }, (_, i) => ({
    month: `قسط ${i + 1}`,
    principal: Math.round(principalPerMonth),
    interest: Math.round(interestPerMonth),
  }));

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('fa-IR', {
      notation: 'compact',
      compactDisplay: 'short'
    }).format(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>نمودار اقساط</CardTitle>
        <CardDescription>
          توزیع اصل و سود در هر قسط ماهانه
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              tickFormatter={formatPrice}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value: number) => new Intl.NumberFormat('fa-IR').format(value) + ' تومان'}
              labelStyle={{ fontFamily: 'inherit' }}
            />
            <Legend 
              wrapperStyle={{ fontFamily: 'inherit' }}
              formatter={(value) => value === 'principal' ? 'اصل وام' : 'سود'}
            />
            <Bar dataKey="principal" stackId="a" fill="hsl(var(--primary))" name="principal" />
            <Bar dataKey="interest" stackId="a" fill="hsl(var(--destructive))" name="interest" />
          </BarChart>
        </ResponsiveContainer>
        
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">قسط ماهانه</p>
            <p className="text-2xl font-bold">{formatPrice(monthlyPayment)}</p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">جمع بازپرداخت</p>
            <p className="text-2xl font-bold">{formatPrice(totalPayment)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};