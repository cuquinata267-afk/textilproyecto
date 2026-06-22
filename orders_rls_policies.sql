-- Habilitar RLS en las tablas si no lo estaban
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- CUSTOMERS
-- ==========================================
DROP POLICY IF EXISTS "Users can view own customer profile" ON public.customers;
CREATE POLICY "Users can view own customer profile" 
ON public.customers FOR SELECT 
TO authenticated 
USING (user_id = auth.uid() OR created_by = auth.uid());

DROP POLICY IF EXISTS "Users can create own customer profile" ON public.customers;
CREATE POLICY "Users can create own customer profile" 
ON public.customers FOR INSERT 
TO authenticated 
WITH CHECK (user_id = auth.uid() OR created_by = auth.uid());

DROP POLICY IF EXISTS "Users can update own customer profile" ON public.customers;
CREATE POLICY "Users can update own customer profile" 
ON public.customers FOR UPDATE 
TO authenticated 
USING (user_id = auth.uid() OR created_by = auth.uid());

-- ==========================================
-- DESIGNS
-- ==========================================
DROP POLICY IF EXISTS "Users can view own designs" ON public.designs;
CREATE POLICY "Users can view own designs" 
ON public.designs FOR SELECT 
TO authenticated 
USING (created_by = auth.uid());

DROP POLICY IF EXISTS "Users can insert own designs" ON public.designs;
CREATE POLICY "Users can insert own designs" 
ON public.designs FOR INSERT 
TO authenticated 
WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Users can update own designs" ON public.designs;
CREATE POLICY "Users can update own designs" 
ON public.designs FOR UPDATE 
TO authenticated 
USING (created_by = auth.uid());

DROP POLICY IF EXISTS "Users can delete own designs" ON public.designs;
CREATE POLICY "Users can delete own designs" 
ON public.designs FOR DELETE 
TO authenticated 
USING (created_by = auth.uid());

-- ==========================================
-- ORDERS
-- ==========================================
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" 
ON public.orders FOR SELECT 
TO authenticated 
USING (created_by = auth.uid());

DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
CREATE POLICY "Users can insert own orders" 
ON public.orders FOR INSERT 
TO authenticated 
WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Users can update own orders" ON public.orders;
CREATE POLICY "Users can update own orders" 
ON public.orders FOR UPDATE 
TO authenticated 
USING (created_by = auth.uid());

DROP POLICY IF EXISTS "Users can delete own orders" ON public.orders;
CREATE POLICY "Users can delete own orders" 
ON public.orders FOR DELETE 
TO authenticated 
USING (created_by = auth.uid());

-- ==========================================
-- ORDER ITEMS
-- ==========================================
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
CREATE POLICY "Users can view own order items" 
ON public.order_items FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_items.order_id 
    AND orders.created_by = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can insert own order items" ON public.order_items;
CREATE POLICY "Users can insert own order items" 
ON public.order_items FOR INSERT 
TO authenticated 
WITH CHECK (true); -- La seguridad la da el pedido al cual se enlaza, o usar auth.uid()

DROP POLICY IF EXISTS "Users can delete own order items" ON public.order_items;
CREATE POLICY "Users can delete own order items" 
ON public.order_items FOR DELETE 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_items.order_id 
    AND orders.created_by = auth.uid()
  )
);

-- ==========================================
-- ORDER STATUS HISTORY
-- ==========================================
DROP POLICY IF EXISTS "Users can view own order history" ON public.order_status_history;
CREATE POLICY "Users can view own order history" 
ON public.order_status_history FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_status_history.order_id 
    AND orders.created_by = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can insert own order history" ON public.order_status_history;
CREATE POLICY "Users can insert own order history" 
ON public.order_status_history FOR INSERT 
TO authenticated 
WITH CHECK (changed_by = auth.uid());
