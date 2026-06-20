-- CREAR BUCKET DE STORAGE PARA LOS MODELOS DE PRENDAS
-- Ejecuta este script en el SQL Editor de Supabase
-- ===================================================================

-- 1. Crear el bucket 'garment-models' si no existe
INSERT INTO storage.buckets (id, name, public)
VALUES ('garment-models', 'garment-models', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Eliminar políticas anteriores si existieran para evitar conflictos
DROP POLICY IF EXISTS "Public Access for garment-models" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload models" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update models" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete models" ON storage.objects;

-- 3. Crear política para permitir la lectura pública de las imágenes
CREATE POLICY "Public Access for garment-models"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'garment-models' );

-- 4. Crear política para permitir a usuarios autenticados subir imágenes
CREATE POLICY "Authenticated users can upload models"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'garment-models' );

-- 5. Crear política para permitir a usuarios autenticados actualizar imágenes
CREATE POLICY "Authenticated users can update models"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'garment-models' );

-- 6. Crear política para permitir a usuarios autenticados borrar imágenes
CREATE POLICY "Authenticated users can delete models"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'garment-models' );
