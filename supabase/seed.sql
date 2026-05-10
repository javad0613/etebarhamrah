-- ============================================================
-- Seed data for local development
-- Runs automatically on `npx supabase db reset` (without --no-seed)
-- ============================================================

-- ---------- Categories ----------
INSERT INTO public.categories (id, name, slug, description, icon, is_active, display_order, parent_id) VALUES
  ('11111111-1111-1111-1111-111111111101', 'موبایل', 'mobile', 'انواع گوشی موبایل', '📱', true, 1, NULL),
  ('11111111-1111-1111-1111-111111111102', 'لپ‌تاپ', 'laptop', 'انواع لپ‌تاپ', '💻', true, 2, NULL),
  ('11111111-1111-1111-1111-111111111103', 'تبلت', 'tablet', 'انواع تبلت', '📲', true, 3, NULL),
  ('11111111-1111-1111-1111-111111111104', 'لوازم جانبی', 'accessories', 'لوازم جانبی موبایل و کامپیوتر', '🎧', true, 4, NULL),
  ('11111111-1111-1111-1111-111111111201', 'سامسونگ', 'samsung', 'گوشی‌های سامسونگ', NULL, true, 1, '11111111-1111-1111-1111-111111111101'),
  ('11111111-1111-1111-1111-111111111202', 'اپل', 'apple-mobile', 'گوشی‌های اپل', NULL, true, 2, '11111111-1111-1111-1111-111111111101'),
  ('11111111-1111-1111-1111-111111111203', 'شیائومی', 'xiaomi', 'گوشی‌های شیائومی', NULL, true, 3, '11111111-1111-1111-1111-111111111101')
ON CONFLICT (id) DO NOTHING;

-- ---------- Products ----------
INSERT INTO public.products (id, title, slug, brand, base_price, description, category_id, stock, images, is_featured, installment_available, discount_percentage, rating, review_count, specs) VALUES
  ('22222222-2222-2222-2222-222222222201', 'گوشی سامسونگ Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra', 'Samsung', 65000000, 'پرچمدار سامسونگ با دوربین ۲۰۰ مگاپیکسلی', '11111111-1111-1111-1111-111111111201', 15, ARRAY['/placeholder.svg'], true, true, 5, 4.8, 124, '{"ram":"12GB","storage":"256GB","screen":"6.8 اینچ"}'::jsonb),
  ('22222222-2222-2222-2222-222222222202', 'گوشی iPhone 15 Pro Max', 'iphone-15-pro-max', 'Apple', 95000000, 'جدیدترین آیفون با چیپ A17 Pro', '11111111-1111-1111-1111-111111111202', 8, ARRAY['/placeholder.svg'], true, true, 0, 4.9, 89, '{"ram":"8GB","storage":"256GB","screen":"6.7 اینچ"}'::jsonb),
  ('22222222-2222-2222-2222-222222222203', 'گوشی Xiaomi 14 Pro', 'xiaomi-14-pro', 'Xiaomi', 42000000, 'پرچمدار شیائومی با دوربین لایکا', '11111111-1111-1111-1111-111111111203', 25, ARRAY['/placeholder.svg'], false, true, 10, 4.6, 56, '{"ram":"12GB","storage":"512GB","screen":"6.7 اینچ"}'::jsonb),
  ('22222222-2222-2222-2222-222222222204', 'لپ‌تاپ MacBook Pro 14"', 'macbook-pro-14', 'Apple', 180000000, 'مک‌بوک پرو با چیپ M3', '11111111-1111-1111-1111-111111111102', 5, ARRAY['/placeholder.svg'], true, true, 0, 4.9, 34, '{"ram":"16GB","storage":"512GB","cpu":"M3"}'::jsonb),
  ('22222222-2222-2222-2222-222222222205', 'تبلت iPad Air', 'ipad-air', 'Apple', 38000000, 'آیپد ایر نسل جدید', '11111111-1111-1111-1111-111111111103', 12, ARRAY['/placeholder.svg'], false, true, 0, 4.7, 45, '{"storage":"128GB","screen":"10.9 اینچ"}'::jsonb),
  ('22222222-2222-2222-2222-222222222206', 'هدفون AirPods Pro 2', 'airpods-pro-2', 'Apple', 12500000, 'هدفون بی‌سیم با حذف نویز فعال', '11111111-1111-1111-1111-111111111104', 30, ARRAY['/placeholder.svg'], true, true, 8, 4.8, 210, '{"battery":"6 ساعت","anc":true}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ---------- Credit Plans ----------
INSERT INTO public.credit_plans (id, name, slug, credit_limit, duration_months, down_payment_percentage, fee_percentage, is_active) VALUES
  ('33333333-3333-3333-3333-333333333301', 'طرح ۶ ماهه', 'plan-6m', 50000000, 6, 20, 8, true),
  ('33333333-3333-3333-3333-333333333302', 'طرح ۱۲ ماهه', 'plan-12m', 100000000, 12, 25, 15, true),
  ('33333333-3333-3333-3333-333333333303', 'طرح ۲۴ ماهه', 'plan-24m', 200000000, 24, 30, 28, true)
ON CONFLICT (id) DO NOTHING;

-- ---------- FAQs ----------
INSERT INTO public.faqs (question, answer, category, display_order, is_active) VALUES
  ('چگونه می‌توانم سفارش ثبت کنم؟', 'پس از ورود به حساب کاربری، محصول مورد نظر را به سبد خرید اضافه کرده و فرآیند پرداخت را تکمیل کنید.', 'general', 1, true),
  ('شرایط خرید اقساطی چیست؟', 'برای خرید اقساطی نیاز به ثبت درخواست اعتبار، ارسال کارت ملی و فیش حقوقی دارید.', 'credit', 2, true),
  ('زمان ارسال کالا چقدر است؟', 'سفارشات معمولاً ظرف ۲ تا ۵ روز کاری ارسال می‌شوند.', 'shipping', 3, true),
  ('آیا امکان مرجوعی کالا وجود دارد؟', 'بله، تا ۷ روز پس از دریافت کالا امکان مرجوعی وجود دارد.', 'returns', 4, true)
ON CONFLICT DO NOTHING;

-- ---------- Site Pages ----------
INSERT INTO public.site_pages (slug, title, content, is_active) VALUES
  ('about', 'درباره ما', E'# درباره موب آنلاین\n\nفروشگاه اینترنتی موب آنلاین با هدف ارائه بهترین محصولات دیجیتال با شرایط اقساطی آسان فعالیت می‌کند.', true),
  ('terms', 'قوانین و مقررات', E'# قوانین و مقررات\n\nاستفاده از این سایت به منزله پذیرش قوانین زیر است...', true),
  ('privacy', 'حریم خصوصی', E'# حریم خصوصی\n\nاطلاعات شخصی شما نزد ما محفوظ است...', true)
ON CONFLICT (slug) DO NOTHING;

-- ---------- Contact Info ----------
INSERT INTO public.contact_info (phone, email, address, working_hours, instagram, telegram, whatsapp)
SELECT '۰۲۱-۸۸۸۸۸۸۸۸', 'info@mobonline.local', 'تهران، خیابان ولیعصر', 'شنبه تا چهارشنبه ۹ تا ۱۸', '@mobonline', '@mobonline', '989121234567'
WHERE NOT EXISTS (SELECT 1 FROM public.contact_info);

-- ---------- Banners ----------
INSERT INTO public.banners (title, subtitle, image_url, link_url, is_active, display_order) VALUES
  ('تخفیف ویژه پاییزی', 'تا ۳۰٪ تخفیف روی گوشی‌های سامسونگ', '/placeholder.svg', '/shop?brand=samsung', true, 1),
  ('خرید اقساطی بدون پیش‌پرداخت', 'با کارت اعتباری موب آنلاین', '/placeholder.svg', '/credit', true, 2)
ON CONFLICT DO NOTHING;

-- ============================================================
-- Sample admin user
-- email: admin@local.dev   password: admin123
-- ============================================================
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'a0000000-0000-0000-0000-000000000001',
  'authenticated', 'authenticated',
  'admin@local.dev',
  crypt('admin123', gen_salt('bf')),
  NOW(), NOW(), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"مدیر سیستم"}'::jsonb,
  false, '', '', '', ''
) ON CONFLICT (id) DO NOTHING;

-- Promote to admin role (handle_new_user trigger creates the profile + customer role automatically)
INSERT INTO public.user_roles (user_id, role)
VALUES ('a0000000-0000-0000-0000-000000000001', 'admin')
ON CONFLICT DO NOTHING;

-- ============================================================
-- Sample customer user
-- email: user@local.dev   password: user123
-- ============================================================
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'a0000000-0000-0000-0000-000000000002',
  'authenticated', 'authenticated',
  'user@local.dev',
  crypt('user123', gen_salt('bf')),
  NOW(), NOW(), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"کاربر تست"}'::jsonb,
  false, '', '', '', ''
) ON CONFLICT (id) DO NOTHING;