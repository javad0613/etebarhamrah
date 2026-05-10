# 🛒 پلتفرم خرید اقساطی موبایل

پلتفرم کامل فروشگاهی با امکان خرید اقساطی، مدیریت اعتبار، CRM و سیستم رفرال.

## 🌟 ویژگی‌های اصلی

- 🛍️ فروشگاه کامل با فیلترهای پیشرفته
- 💳 سیستم خرید اقساطی و مدیریت اعتبار
- 🧮 محاسبه‌گر اقساط real-time
- 👥 CRM یکپارچه با پروفایل ۳۶۰ درجه
- 🎁 سیستم رفرال با QR Code
- 📊 پنل ادمین کامل
- 💼 پنل فروشنده

## 🛠️ تکنولوژی‌ها

- React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (Auth + Database)
- React Query
- React Router DOM

## 📦 نصب و اجرا

```bash
# نصب وابستگی‌ها
npm install

# اجرا در حالت توسعه
npm run dev

# ساخت نسخه production
npm run build
```

## 🗄️ ساختار دیتابیس

جداول اصلی:
- `user_roles` - نقش‌های امن کاربران
- `profiles` - پروفایل کاربران
- `products` - محصولات
- `orders` - سفارشات
- `installments` - اقساط
- `credit_plans` - طرح‌های اعتباری
- `credit_applications` - درخواست‌های اعتبار
- `referrals` - سیستم معرفی
- `crm_notes` - یادداشت‌های CRM

## 🔐 امنیت

- Row Level Security (RLS) روی تمام جداول
- Role-based access control
- جداول نقش امن با security definer functions
- بازیابی رمز عبور با لینک ۱۵ دقیقه‌ای

## 🚀 استقرار

پروژه به‌صورت خودکار در Lovable Cloud قابل deploy است. برای استقرار روی سرویس‌های دیگر، فایل‌های `dist/` را آپلود کنید.

## 📞 لینک‌های مفید

- [Lovable Project](https://lovable.dev/projects/30e5bd4c-8a13-4718-962a-0428eb55dcea)
- [Documentation](https://docs.lovable.dev)

---

**وضعیت:** Production Ready ✅  
**نسخه:** 1.0.0
