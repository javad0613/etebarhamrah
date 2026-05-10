-- Fix function search path for notify_admin_credit_application
DROP FUNCTION IF EXISTS public.notify_admin_credit_application() CASCADE;

CREATE OR REPLACE FUNCTION public.notify_admin_credit_application()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

-- Recreate trigger
DROP TRIGGER IF EXISTS credit_application_notification_trigger ON public.credit_applications;
CREATE TRIGGER credit_application_notification_trigger
  AFTER INSERT OR UPDATE ON public.credit_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admin_credit_application();