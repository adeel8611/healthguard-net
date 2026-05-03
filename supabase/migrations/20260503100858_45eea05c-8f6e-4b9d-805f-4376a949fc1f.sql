-- Make vendor_id optional
ALTER TABLE public.products ALTER COLUMN vendor_id DROP NOT NULL;

-- Replace product policies
DROP POLICY IF EXISTS "Vendors create their products" ON public.products;
DROP POLICY IF EXISTS "Vendors update own products" ON public.products;
DROP POLICY IF EXISTS "Vendors delete own products" ON public.products;

CREATE POLICY "Anyone can create a product"
ON public.products FOR INSERT
WITH CHECK (
  vendor_id IS NULL
  OR (auth.uid() = vendor_id AND public.has_role(auth.uid(), 'vendor'))
);

CREATE POLICY "Owner or anonymous can update product"
ON public.products FOR UPDATE
USING (
  vendor_id IS NULL
  OR auth.uid() = vendor_id
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Owner or anonymous can delete product"
ON public.products FOR DELETE
USING (
  vendor_id IS NULL
  OR auth.uid() = vendor_id
  OR public.has_role(auth.uid(), 'admin')
);

-- Storage policies for product-images
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
DROP POLICY IF EXISTS "Vendors upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Vendors update product images" ON storage.objects;
DROP POLICY IF EXISTS "Vendors delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone read product images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone update product images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone delete product images" ON storage.objects;

CREATE POLICY "Anyone read product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Anyone upload product images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Anyone update product images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-images');

CREATE POLICY "Anyone delete product images"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images');