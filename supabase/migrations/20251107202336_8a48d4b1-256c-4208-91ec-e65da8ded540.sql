-- Update credit_status enum to include 'pending' status
ALTER TYPE credit_status ADD VALUE IF NOT EXISTS 'pending';