-- Este script permite que cualquier usuario (incluso sin iniciar sesión)
-- pueda leer las tablas del catálogo.

-- 1. Políticas para 'garment_categories'
DROP POLICY IF EXISTS "Public can view categories" ON public.garment_categories;
CREATE POLICY "Public can view categories" 
ON public.garment_categories 
FOR SELECT 
TO public 
USING (true);

-- 2. Políticas para 'materials'
DROP POLICY IF EXISTS "Public can view materials" ON public.materials;
CREATE POLICY "Public can view materials" 
ON public.materials 
FOR SELECT 
TO public 
USING (true);

-- 3. Políticas para 'garments'
DROP POLICY IF EXISTS "Public can view garments" ON public.garments;
CREATE POLICY "Public can view garments" 
ON public.garments 
FOR SELECT 
TO public 
USING (true);

-- 4. Políticas para 'garment_materials'
DROP POLICY IF EXISTS "Public can view garment_materials" ON public.garment_materials;
CREATE POLICY "Public can view garment_materials" 
ON public.garment_materials 
FOR SELECT 
TO public 
USING (true);
