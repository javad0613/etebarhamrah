# 🐳 راه‌اندازی Supabase به‌صورت لوکال

این راهنما به شما کمک می‌کند کل بک‌اند پروژه (Postgres + Auth + Storage + Edge Functions + Studio) را روی سیستم خودتان با Docker اجرا کنید — بدون نیاز به اینترنت یا حساب Supabase.

---

## ۱. پیش‌نیازها

| ابزار | توضیح |
|-------|-------|
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | باید روشن باشد |
| Node.js 18+ | برای اجرای Vite |
| `npx` | همراه Node نصب می‌شود |

> 💡 نیازی به نصب جداگانه‌ی Supabase CLI نیست — `npx supabase` آن را خودکار می‌گیرد.

---

## ۲. راه‌اندازی یک‌مرحله‌ای

```bash
npm run setup:local
```

این اسکریپت به‌صورت خودکار:
1. Docker را بررسی می‌کند
2. وابستگی‌های npm را نصب می‌کند
3. کانتینرهای Supabase را بالا می‌آورد (Postgres, GoTrue, PostgREST, Storage, Realtime, Studio)
4. تمام migrationهای پوشه `supabase/migrations/` را روی DB لوکال اعمال می‌کند
5. دیتای نمونه (`supabase/seed.sql`) شامل دسته‌بندی‌ها، محصولات، طرح‌های اعتباری، صفحات، FAQ و ۲ کاربر نمونه را وارد می‌کند
6. فایل `.env.local` را از روی `.env.local.example` می‌سازد

### 👤 کاربران پیش‌فرض پس از seed

| نقش | ایمیل | رمز عبور |
|-----|-------|---------|
| ادمین | `admin@local.dev` | `admin123` |
| کاربر عادی | `user@local.dev` | `user123` |

---

## ۳. اجرای پروژه با دیتابیس لوکال

```bash
npm run dev:local
```

Vite به‌صورت خودکار مقادیر `.env.local` را روی `.env` اولویت می‌دهد، پس کلاینت Supabase به `http://127.0.0.1:54321` متصل می‌شود.

---

## ۴. آدرس‌های مفید (پس از start شدن)

| سرویس | آدرس |
|-------|------|
| 🎨 **Studio** (پنل مدیریت DB) | http://127.0.0.1:54323 |
| 🔌 **API Gateway** | http://127.0.0.1:54321 |
| 🐘 **Postgres** | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |
| 📧 **Inbucket** (ایمیل تست) | http://127.0.0.1:54324 |

---

## ۵. دستورات روزمره

```bash
npm run supabase:start    # فقط بک‌اند را بالا بیاور
npm run supabase:stop     # خاموش کردن کانتینرها
npm run supabase:status   # نمایش وضعیت + کلیدها
npm run supabase:reset    # پاک کردن DB + اجرای دوباره migrations + seed
npm run supabase:studio   # باز کردن Studio در مرورگر (مک)
```

---

## ۶. کار با schema و migrations

- هر فایل SQL در `supabase/migrations/` به ترتیب timestamp اجرا می‌شود.
- برای ساخت migration جدید به‌صورت لوکال:
  ```bash
  npx supabase migration new my_change
  # ویرایش فایل SQL ساخته‌شده
  npm run supabase:reset   # اعمال روی DB لوکال
  ```
- برای همگام‌سازی schema از Cloud به لوکال:
  ```bash
  npx supabase link --project-ref vkmixalphgmiwpfiiuss
  npx supabase db pull
  ```

---

## ۷. Edge Functions به‌صورت لوکال

```bash
npx supabase functions serve            # همه functions
npx supabase functions serve send-otp   # فقط یکی
```

Secrets مورد نیاز را در یک فایل `supabase/.env` قرار دهید:

```env
FARAZSMS_API_KEY=...
FARAZSMS_PATTERN_CODE=...
FARAZSMS_ORIGINATOR=...
LOVABLE_API_KEY=...
```

سپس:
```bash
npx supabase functions serve --env-file supabase/.env
```

---

## ۸. گرفتن دیتای فعلی از Cloud (اختیاری)

اگر می‌خواهید با همان داده‌های پروداکشن کار کنید:

```bash
npx supabase link --project-ref vkmixalphgmiwpfiiuss
npx supabase db dump --data-only -f supabase/seed.sql
npm run supabase:reset    # data از seed.sql خودکار لود می‌شود
```

---

## ۹. آپلود به GitHub

تمام موارد زیر در ریپو هستند و کار می‌کنند:
- `supabase/migrations/*` — کل schema
- `supabase/functions/*` — کد edge functions
- `supabase/config.toml` — تنظیمات
- `.env.local.example` — راهنما برای دیگران

فایل `.env.local` و `supabase/.env` نباید commit شوند (در `.gitignore` معمولی هستند).

بعد از clone هر کسی فقط با یک دستور پروژه را بالا می‌آورد:
```bash
npm install && npm run setup:local && npm run dev:local
```

---

## ❗ نکات مهم

- **Auth لوکال** از همان GoTrue پروداکشن استفاده می‌کند — OTP و JWT کار می‌کنند.
- ایمیل‌های تأیید/ریست به جای ارسال واقعی، به **Inbucket** می‌روند: http://127.0.0.1:54324
- کلیدهای داخل `.env.local.example` کلیدهای **پیش‌فرض و عمومی** Supabase CLI هستند — هرگز در پروداکشن استفاده نشوند.
- اگر پورت‌ها اشغال بودند، آن‌ها را در `supabase/config.toml` تغییر دهید (بخش `[api]`, `[db]`, `[studio]`).