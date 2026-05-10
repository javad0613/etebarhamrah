import { z } from "zod";

// Auth validation schemas
export const signInSchema = z.object({
  email: z.string().trim().email({ message: "ایمیل نامعتبر است" }),
  password: z.string().min(6, { message: "رمز عبور باید حداقل ۶ کاراکتر باشد" }),
});

export const signUpSchema = z.object({
  full_name: z.string().trim().min(1, { message: "نام و نام خانوادگی الزامی است" }).max(100, { message: "نام نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  phone: z.string().trim().regex(/^09\d{9}$/, { message: "شماره موبایل نامعتبر است" }),
  email: z.string().trim().email({ message: "ایمیل نامعتبر است" }).max(255, { message: "ایمیل نباید بیشتر از ۲۵۵ کاراکتر باشد" }),
  password: z
    .string()
    .min(8, { message: "رمز عبور باید حداقل ۸ کاراکتر باشد" })
    .regex(/^(?=.*[A-Za-z])(?=.*\d)/, { message: "رمز عبور باید شامل حروف و عدد باشد" }),
  referral_code: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email({ message: "ایمیل نامعتبر است" }),
});

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, { message: "رمز عبور باید حداقل ۸ کاراکتر باشد" })
    .regex(/^(?=.*[A-Za-z])(?=.*\d)/, { message: "رمز عبور باید شامل حروف و عدد باشد" }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "رمزهای عبور مطابقت ندارند",
  path: ["confirmPassword"],
});

// Profile Update validation schema
export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, { message: "نام و نام خانوادگی الزامی است" }).max(100, { message: "نام نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  phone: z.string().trim().regex(/^09\d{9}$/, { message: "شماره موبایل نامعتبر است" }),
  national_id: z.union([
    z.string().trim().regex(/^\d{10}$/, { message: "کد ملی باید ۱۰ رقم باشد" }),
    z.literal("")
  ]),
  birth_date: z.union([
    z.string().trim().min(1, { message: "تاریخ تولد الزامی است" }),
    z.literal("")
  ]).optional(),
});

// Credit Wizard validation schemas
export const creditWizardStep1Schema = z.object({
  full_name: z.string().trim().min(1, { message: "نام و نام خانوادگی الزامی است" }).max(100, { message: "نام نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  national_id: z.string().trim().regex(/^\d{10}$/, { message: "کد ملی باید ۱۰ رقم باشد" }),
  father_name: z.string().trim().min(1, { message: "نام پدر الزامی است" }).max(100, { message: "نام پدر نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  birth_date: z.string().trim().min(1, { message: "تاریخ تولد الزامی است" }),
});

export const creditWizardStep2Schema = z.object({
  province: z.string().trim().min(1, { message: "استان الزامی است" }),
  city: z.string().trim().min(1, { message: "شهر الزامی است" }),
  postal_code: z.string().trim().regex(/^\d{10}$/, { message: "کد پستی باید ۱۰ رقم باشد" }),
  full_address: z.string().trim().min(10, { message: "آدرس کامل حداقل ۱۰ کاراکتر است" }).max(500, { message: "آدرس نباید بیشتر از ۵۰۰ کاراکتر باشد" }),
});

export const creditWizardStep3Schema = z.object({
  job_title: z.string().trim().min(1, { message: "عنوان شغلی الزامی است" }).max(100, { message: "عنوان شغلی نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  company_name: z.string().trim().min(1, { message: "نام شرکت الزامی است" }).max(100, { message: "نام شرکت نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  monthly_income: z.string().trim().min(1, { message: "درآمد ماهانه الزامی است" }).refine((val) => !isNaN(Number(val)) && Number(val) > 0, { message: "درآمد باید عدد مثبت باشد" }),
});

export const creditWizardStep4Schema = z.object({
  guarantor_name: z.string().trim().min(1, { message: "نام ضامن الزامی است" }).max(100, { message: "نام ضامن نباید بیشتر از ۱۰۰ کاراکتر باشد" }),
  guarantor_phone: z.string().trim().regex(/^09\d{9}$/, { message: "شماره موبایل ضامن نامعتبر است" }),
  guarantor_relation: z.string().trim().min(1, { message: "نسبت با ضامن الزامی است" }).max(50, { message: "نسبت نباید بیشتر از ۵۰ کاراکتر باشد" }),
});

// Checkout validation schema
export const checkoutSchema = z.object({
  address_id: z.string().uuid({ message: "آدرس نامعتبر است" }).min(1, { message: "آدرس تحویل الزامی است" }),
  payment_method: z.enum(["cash", "installment"], { message: "روش پرداخت نامعتبر است" }),
  notes: z.string().max(1000, { message: "یادداشت نباید بیشتر از ۱۰۰۰ کاراکتر باشد" }).optional(),
});

// Types
export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type CreditWizardStep1Input = z.infer<typeof creditWizardStep1Schema>;
export type CreditWizardStep2Input = z.infer<typeof creditWizardStep2Schema>;
export type CreditWizardStep3Input = z.infer<typeof creditWizardStep3Schema>;
export type CreditWizardStep4Input = z.infer<typeof creditWizardStep4Schema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
