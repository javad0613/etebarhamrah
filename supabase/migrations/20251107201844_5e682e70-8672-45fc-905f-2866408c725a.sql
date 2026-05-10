-- Create notifications table for admin alerts
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  type TEXT NOT NULL DEFAULT 'credit_application',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Admins can view all notifications
CREATE POLICY "Admins can view all notifications"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Admins can update notifications (mark as read)
CREATE POLICY "Admins can update notifications"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (is_admin());

-- System can insert notifications
CREATE POLICY "System can insert notifications"
  ON public.notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Enable realtime for credit_applications
ALTER PUBLICATION supabase_realtime ADD TABLE public.credit_applications;

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Function to create notification when credit application is submitted
CREATE OR REPLACE FUNCTION public.notify_admin_credit_application()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create notification when status changes to 'pending'
  IF NEW.status = 'pending' AND (TG_OP = 'INSERT' OR OLD.status != 'pending') THEN
    INSERT INTO public.notifications (user_id, type, title, message, link)
    SELECT 
      NEW.user_id,
      'credit_application',
      'درخواست اعتبار جدید',
      'درخواست اعتبار جدید با مبلغ ' || NEW.requested_amount::TEXT || ' تومان ثبت شد.',
      '/admin/credit-applications'
    FROM public.profiles
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for credit application notifications
DROP TRIGGER IF EXISTS credit_application_notification_trigger ON public.credit_applications;
CREATE TRIGGER credit_application_notification_trigger
  AFTER INSERT OR UPDATE ON public.credit_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admin_credit_application();