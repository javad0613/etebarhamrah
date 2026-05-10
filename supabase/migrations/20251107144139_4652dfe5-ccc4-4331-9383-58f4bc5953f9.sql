-- Create security definer function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Admin policies for profiles
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (public.is_admin());

-- Admin policies for categories
CREATE POLICY "Admins can insert categories" ON public.categories
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories" ON public.categories
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete categories" ON public.categories
  FOR DELETE USING (public.is_admin());

CREATE POLICY "Admins can view all categories" ON public.categories
  FOR SELECT USING (public.is_admin());

-- Admin policies for products
CREATE POLICY "Admins can insert products" ON public.products
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update products" ON public.products
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete products" ON public.products
  FOR DELETE USING (public.is_admin());

-- Admin policies for product_variants
CREATE POLICY "Admins can insert product variants" ON public.product_variants
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update product variants" ON public.product_variants
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete product variants" ON public.product_variants
  FOR DELETE USING (public.is_admin());

-- Admin policies for credit_plans
CREATE POLICY "Admins can insert credit plans" ON public.credit_plans
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update credit plans" ON public.credit_plans
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete credit plans" ON public.credit_plans
  FOR DELETE USING (public.is_admin());

-- Admin policies for credit_applications
CREATE POLICY "Admins can view all credit applications" ON public.credit_applications
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all credit applications" ON public.credit_applications
  FOR UPDATE USING (public.is_admin());

-- Admin policies for orders
CREATE POLICY "Admins can view all orders" ON public.orders
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all orders" ON public.orders
  FOR UPDATE USING (public.is_admin());

-- Admin policies for order_items
CREATE POLICY "Admins can view all order items" ON public.order_items
  FOR SELECT USING (public.is_admin());

-- Admin policies for installments
CREATE POLICY "Admins can view all installments" ON public.installments
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all installments" ON public.installments
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can insert installments" ON public.installments
  FOR INSERT WITH CHECK (public.is_admin());

-- Admin policies for referrals
CREATE POLICY "Admins can view all referrals" ON public.referrals
  FOR SELECT USING (public.is_admin());

-- Admin policies for crm_notes
CREATE POLICY "Admins can view all crm notes" ON public.crm_notes
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert crm notes" ON public.crm_notes
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update crm notes" ON public.crm_notes
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete crm notes" ON public.crm_notes
  FOR DELETE USING (public.is_admin());

-- Admin policies for stories
CREATE POLICY "Admins can insert stories" ON public.stories
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update stories" ON public.stories
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete stories" ON public.stories
  FOR DELETE USING (public.is_admin());

CREATE POLICY "Admins can view all stories" ON public.stories
  FOR SELECT USING (public.is_admin());

-- Admin policies for addresses
CREATE POLICY "Admins can view all addresses" ON public.addresses
  FOR SELECT USING (public.is_admin());

-- Admin policies for job_info
CREATE POLICY "Admins can view all job info" ON public.job_info
  FOR SELECT USING (public.is_admin());

-- Admin policies for guarantors
CREATE POLICY "Admins can view all guarantors" ON public.guarantors
  FOR SELECT USING (public.is_admin());