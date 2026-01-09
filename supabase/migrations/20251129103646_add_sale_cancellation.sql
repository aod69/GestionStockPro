/*
  # Add Sale Cancellation Feature

  1. Schema Changes
    - Add 'canceled' status to sales.statut check constraint
    - Add cancellation_reason column to sales table
    - Add canceled_at timestamp column to sales table
    - Add canceled_by column to track who canceled the sale

  2. Security
    - Existing RLS policies remain unchanged
    - All data is preserved for audit purposes

  3. Notes
    - This migration adds cancellation capability without deleting records
    - Canceled sales will be marked with status 'canceled' and timestamped
    - Optional cancellation reason can be provided for audit trail
*/

-- Add cancellation_reason column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'cancellation_reason'
  ) THEN
    ALTER TABLE sales ADD COLUMN cancellation_reason text;
  END IF;
END $$;

-- Add canceled_at timestamp column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'canceled_at'
  ) THEN
    ALTER TABLE sales ADD COLUMN canceled_at timestamptz;
  END IF;
END $$;

-- Add canceled_by column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sales' AND column_name = 'canceled_by'
  ) THEN
    ALTER TABLE sales ADD COLUMN canceled_by uuid REFERENCES profiles(id);
  END IF;
END $$;

-- Update the status check constraint to include 'canceled'
DO $$
BEGIN
  -- Drop existing constraint
  ALTER TABLE sales DROP CONSTRAINT IF EXISTS sales_statut_check;

  -- Add new constraint with 'canceled' status
  ALTER TABLE sales ADD CONSTRAINT sales_statut_check
    CHECK (statut = ANY (ARRAY['payee'::text, 'partielle'::text, 'impayee'::text, 'canceled'::text]));
END $$;

-- Add index on canceled_at for better query performance
CREATE INDEX IF NOT EXISTS idx_sales_canceled_at ON sales(canceled_at) WHERE canceled_at IS NOT NULL;

-- Add index on statut for filtering
CREATE INDEX IF NOT EXISTS idx_sales_statut ON sales(statut);
