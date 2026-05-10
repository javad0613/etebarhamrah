-- Update credit_plans table with bank information
UPDATE credit_plans 
SET 
  name = 'بانک ملت',
  slug = 'mellat-bank',
  fee_percentage = 18,
  down_payment_percentage = 30,
  duration_months = 12,
  credit_limit = 100000000
WHERE slug = 'silver';

UPDATE credit_plans 
SET 
  name = 'بانک بلو',
  slug = 'blu-bank',
  fee_percentage = 15,
  down_payment_percentage = 20,
  duration_months = 18,
  credit_limit = 150000000
WHERE slug = 'gold';

UPDATE credit_plans 
SET 
  name = 'بانک تجارت',
  slug = 'tejarat-bank',
  fee_percentage = 20,
  down_payment_percentage = 40,
  duration_months = 6,
  credit_limit = 50000000
WHERE slug = 'base';

-- Add bank_logo column to credit_plans
ALTER TABLE credit_plans ADD COLUMN IF NOT EXISTS bank_logo TEXT;

-- Update with placeholder logos (will be replaced with actual logos)
UPDATE credit_plans SET bank_logo = '/bank-logos/mellat.png' WHERE slug = 'mellat-bank';
UPDATE credit_plans SET bank_logo = '/bank-logos/blu.png' WHERE slug = 'blu-bank';
UPDATE credit_plans SET bank_logo = '/bank-logos/tejarat.png' WHERE slug = 'tejarat-bank';

-- Add amount and duration columns to credit_applications
ALTER TABLE credit_applications ADD COLUMN IF NOT EXISTS requested_amount NUMERIC;
ALTER TABLE credit_applications ADD COLUMN IF NOT EXISTS requested_duration_months INTEGER;
ALTER TABLE credit_applications ADD COLUMN IF NOT EXISTS monthly_payment NUMERIC;
ALTER TABLE credit_applications ADD COLUMN IF NOT EXISTS total_payment NUMERIC;