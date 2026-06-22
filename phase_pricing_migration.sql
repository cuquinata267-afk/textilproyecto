-- ==========================================
-- PHASE: Pricing, Bulk Discounts, Receipts, Billing Settings and Reports
-- RUN THIS SCRIPT IN THE SUPABASE SQL EDITOR
-- ==========================================

-- 1. Create discount_tiers table
CREATE TABLE IF NOT EXISTS public.discount_tiers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  min_quantity integer NOT NULL CHECK (min_quantity > 0),
  discount_percent numeric(5,2) NOT NULL CHECK (discount_percent >= 0 AND discount_percent <= 100),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for discount_tiers
ALTER TABLE public.discount_tiers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active discount tiers" ON public.discount_tiers;
CREATE POLICY "Public can view active discount tiers" 
ON public.discount_tiers FOR SELECT 
TO public 
USING (is_active = true);

DROP POLICY IF EXISTS "Staff can manage discount tiers" ON public.discount_tiers;
CREATE POLICY "Staff can manage discount tiers" 
ON public.discount_tiers FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('superadmin', 'admin')
  )
);


-- 2. Create billing_settings table
CREATE TABLE IF NOT EXISTS public.billing_settings (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  business_name text NOT NULL DEFAULT 'TextilFlow S.R.L.',
  business_nit text NOT NULL DEFAULT '0000000000',
  business_address text NOT NULL DEFAULT 'Dirección Principal, Ciudad',
  business_phone text NOT NULL DEFAULT '000-0000',
  business_email text NOT NULL DEFAULT 'contacto@textilflow.com',
  default_tax_rate numeric(5,2) NOT NULL DEFAULT 0.00,
  receipt_footer text NOT NULL DEFAULT 'Documento no válido como factura fiscal. Prototipo académico.',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert default billing settings row if empty
INSERT INTO public.billing_settings (business_name)
SELECT 'TextilFlow S.R.L.'
WHERE NOT EXISTS (SELECT 1 FROM public.billing_settings);

-- Enable RLS for billing_settings
ALTER TABLE public.billing_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view billing settings" ON public.billing_settings;
CREATE POLICY "Authenticated users can view billing settings" 
ON public.billing_settings FOR SELECT 
TO authenticated 
USING (true);

DROP POLICY IF EXISTS "Staff can manage billing settings" ON public.billing_settings;
CREATE POLICY "Staff can manage billing settings" 
ON public.billing_settings FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('superadmin', 'admin')
  )
);


-- 3. Add new columns to orders table
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS discount_total numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS tax_total numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS currency text DEFAULT 'BOB',
ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS payment_method text,
ADD COLUMN IF NOT EXISTS receipt_url text,
ADD COLUMN IF NOT EXISTS receipt_generated_at timestamp with time zone;


-- 4. Add new columns to order_items table
ALTER TABLE public.order_items 
ADD COLUMN IF NOT EXISTS base_unit_price numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS material_extra_price numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS unit_price_before_discount numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS discount_rate numeric(5,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS discount_amount numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS line_subtotal numeric(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS line_total numeric(10,2) DEFAULT 0.00;


-- 5. Create order_documents table
CREATE TABLE IF NOT EXISTS public.order_documents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  document_type text NOT NULL DEFAULT 'receipt',
  document_number text NOT NULL,
  pdf_url text,
  subtotal numeric(10,2) NOT NULL DEFAULT 0.00,
  discount_total numeric(10,2) NOT NULL DEFAULT 0.00,
  tax_total numeric(10,2) NOT NULL DEFAULT 0.00,
  total numeric(10,2) NOT NULL DEFAULT 0.00,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for order_documents
ALTER TABLE public.order_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own order documents" ON public.order_documents;
CREATE POLICY "Users can view own order documents" 
ON public.order_documents FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_documents.order_id 
    AND (orders.created_by = auth.uid() OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('superadmin', 'admin', 'sales')
    ))
  )
);

DROP POLICY IF EXISTS "Staff can insert order documents" ON public.order_documents;
CREATE POLICY "Staff can insert order documents" 
ON public.order_documents FOR INSERT 
TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('superadmin', 'admin', 'sales')
  )
);
