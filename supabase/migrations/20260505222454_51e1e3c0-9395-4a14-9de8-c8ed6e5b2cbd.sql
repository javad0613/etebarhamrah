
-- site_pages
CREATE TABLE public.site_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  is_active boolean DEFAULT true,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.site_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active pages" ON public.site_pages FOR SELECT USING (is_active = true);
CREATE POLICY "Admins manage pages select" ON public.site_pages FOR SELECT USING (is_admin());
CREATE POLICY "Admins insert pages" ON public.site_pages FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admins update pages" ON public.site_pages FOR UPDATE USING (is_admin());
CREATE POLICY "Admins delete pages" ON public.site_pages FOR DELETE USING (is_admin());
CREATE TRIGGER trg_site_pages_updated BEFORE UPDATE ON public.site_pages FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- faqs
CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text DEFAULT 'general',
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active faqs" ON public.faqs FOR SELECT USING (is_active = true);
CREATE POLICY "Admins view all faqs" ON public.faqs FOR SELECT USING (is_admin());
CREATE POLICY "Admins insert faqs" ON public.faqs FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admins update faqs" ON public.faqs FOR UPDATE USING (is_admin());
CREATE POLICY "Admins delete faqs" ON public.faqs FOR DELETE USING (is_admin());
CREATE TRIGGER trg_faqs_updated BEFORE UPDATE ON public.faqs FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- contact_messages
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text,
  subject text,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins view messages" ON public.contact_messages FOR SELECT USING (is_admin());
CREATE POLICY "Admins update messages" ON public.contact_messages FOR UPDATE USING (is_admin());
CREATE POLICY "Admins delete messages" ON public.contact_messages FOR DELETE USING (is_admin());

-- contact_info (singleton)
CREATE TABLE public.contact_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text,
  email text,
  address text,
  working_hours text,
  instagram text,
  telegram text,
  whatsapp text,
  map_embed text,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view contact info" ON public.contact_info FOR SELECT USING (true);
CREATE POLICY "Admins insert contact info" ON public.contact_info FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admins update contact info" ON public.contact_info FOR UPDATE USING (is_admin());
CREATE TRIGGER trg_contact_info_updated BEFORE UPDATE ON public.contact_info FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Seed default content
INSERT INTO public.site_pages (slug, title, content) VALUES
('about', 'درباره ما', E'# درباره موب‌آنلاین\n\nموب‌آنلاین فروشگاه تخصصی موبایل و لوازم جانبی با امکان خرید اقساطی بانکی است. ما با همکاری بانک‌های معتبر کشور، امکان تهیه آسان گوشی هوشمند و لوازم دیجیتال را برای شما فراهم می‌کنیم.\n\n## ماموریت ما\nارائه بهترین تجربه خرید آنلاین با شفافیت کامل قیمت و خدمات پس از فروش حرفه‌ای.\n\n## چرا موب‌آنلاین؟\n- ضمانت اصالت کالا\n- ارسال سریع به سراسر کشور\n- پرداخت اقساطی بدون ضامن (طرح‌های منتخب)\n- پشتیبانی ۷ روز هفته'),
('terms', 'قوانین و مقررات', E'# قوانین و مقررات\n\n## ۱. پذیرش قوانین\nبا ثبت‌نام و استفاده از خدمات موب‌آنلاین، شما تمامی این قوانین را می‌پذیرید.\n\n## ۲. ثبت سفارش\nسفارشات پس از تایید پرداخت یا تایید درخواست اعتبار قابل پردازش هستند.\n\n## ۳. ارسال و تحویل\nزمان ارسال بسته به موقعیت جغرافیایی بین ۱ تا ۵ روز کاری متغیر است.\n\n## ۴. بازگشت کالا\nطبق قانون تجارت الکترونیک، خریدار تا ۷ روز کاری پس از تحویل، حق انصراف دارد.\n\n## ۵. خرید اقساطی\nشرایط هر طرح اقساطی، ضامن، و مدارک مورد نیاز در صفحه طرح‌های اعتباری اعلام می‌شود.'),
('privacy', 'حریم خصوصی', E'# سیاست حریم خصوصی\n\nحفظ حریم خصوصی کاربران از مهم‌ترین اولویت‌های موب‌آنلاین است.\n\n## اطلاعاتی که جمع‌آوری می‌کنیم\n- اطلاعات هویتی (نام، کد ملی، شماره تماس)\n- اطلاعات سفارش و آدرس\n- مدارک مورد نیاز برای درخواست اعتبار\n\n## نحوه استفاده\n- پردازش سفارش و ارسال کالا\n- ارسال پیامک‌های اطلاع‌رسانی سفارش\n- بررسی درخواست‌های اعتبار\n\n## امنیت\nتمامی مدارک حساس به‌صورت رمزگذاری شده ذخیره و فقط برای مدت محدود قابل دسترسی توسط ادمین هستند.\n\n## تماس\nبرای حذف اطلاعات یا سوال درباره حریم خصوصی با info@mobonline.ir در ارتباط باشید.');

INSERT INTO public.faqs (question, answer, category, display_order) VALUES
('چگونه می‌توانم خرید اقساطی انجام دهم؟', 'پس از ثبت‌نام در سایت، به بخش "درخواست اعتبار" مراجعه کنید و فرم را تکمیل نمایید. پس از تایید درخواست توسط بانک، می‌توانید محصولات را به‌صورت اقساطی خریداری کنید.', 'credit', 1),
('زمان ارسال سفارش چقدر است؟', 'سفارشات اهواز در همان روز کاری و سایر شهرها بین ۲ تا ۵ روز کاری ارسال می‌شوند.', 'shipping', 2),
('آیا کالاها اصل و دارای ضمانت هستند؟', 'بله، تمامی کالاهای موجود در سایت اصل بوده و دارای ضمانت معتبر شرکتی هستند.', 'general', 3),
('شرایط بازگشت کالا چیست؟', 'شما تا ۷ روز کاری پس از دریافت کالا حق انصراف دارید (مشروط به سالم بودن بسته‌بندی و عدم استفاده).', 'return', 4),
('چگونه با پشتیبانی تماس بگیرم؟', 'از طریق شماره ۰۹۹۹۱۶۶۱۷۱۷ یا ایمیل info@mobonline.ir با پشتیبانی در ارتباط باشید.', 'support', 5);

INSERT INTO public.contact_info (phone, email, address, working_hours, instagram, telegram, whatsapp) VALUES
('۰۹۹۹۱۶۶۱۷۱۷', 'info@mobonline.ir', 'اهواز، چهارراه نادری، پاساژ آرین، طبقه زیرین، واحد ۵، فروشگاه اهورا', 'شنبه تا پنجشنبه: ۹ صبح تا ۹ شب', 'mobonline.ir', 'mobonline_ir', '989991661717');
