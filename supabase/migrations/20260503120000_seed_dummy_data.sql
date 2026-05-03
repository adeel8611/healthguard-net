-- Seed dummy data for anonymous_uploads table
-- This adds sample data with placeholder images from Unsplash

-- Dresses category data
insert into public.anonymous_uploads (category, session_id, description, files_count, files_metadata, uploaded_at) values
  (
    'dresses',
    gen_random_uuid(),
    'Elegant white wedding dress with lace details. Perfect for summer weddings. Size 8, never worn.',
    1,
    '[{"name": "wedding-dress.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1594552072238-5c4a07c9e3a7?w=600&h=800&fit=crop", "size": 2048576}]',
    now() - interval '1 day'
  ),
  (
    'dresses',
    gen_random_uuid(),
    'Vintage evening gown in deep red. Silk fabric with intricate beading. Suitable for formal events.',
    1,
    '[{"name": "red-gown.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop", "size": 1843200}]',
    now() - interval '2 days'
  ),
  (
    'dresses',
    gen_random_uuid(),
    'Floral print summer dress. Lightweight cotton, perfect for outdoor ceremonies.',
    1,
    '[{"name": "floral-dress.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop", "size": 1536000}]',
    now() - interval '3 days'
  ),
  (
    'dresses',
    gen_random_uuid(),
    'Classic black cocktail dress. Knee-length, modern cut. Ideal for receptions and parties.',
    1,
    '[{"name": "black-cocktail.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&h=800&fit=crop", "size": 1920000}]',
    now() - interval '4 days'
  );

-- Cars category data
insert into public.anonymous_uploads (category, session_id, description, files_count, files_metadata, uploaded_at) values
  (
    'cars',
    gen_random_uuid(),
    'Luxury sedan available for special occasions. White exterior, leather interior, clean history.',
    1,
    '[{"name": "luxury-sedan.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1555215695-3004980adade?w=600&h=400&fit=crop", "size": 3072000}]',
    now() - interval '1 day'
  ),
  (
    'cars',
    gen_random_uuid(),
    'Vintage convertible in mint condition. Perfect for weddings and photo shoots. Red with white top.',
    1,
    '[{"name": "vintage-convertible.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&h=400&fit=crop", "size": 2867200}]',
    now() - interval '2 days'
  ),
  (
    'cars',
    gen_random_uuid(),
    'Modern SUV for family events. Spacious interior, excellent safety features, GPS included.',
    1,
    '[{"name": "family-suv.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&h=400&fit=crop", "size": 2764800}]',
    now() - interval '3 days'
  ),
  (
    'cars',
    gen_random_uuid(),
    'Sports car for thrill seekers. High performance, stunning black finish. Weekend availability.',
    1,
    '[{"name": "sports-car.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&h=400&fit=crop", "size": 2662400}]',
    now() - interval '4 days'
  );

-- Accessories category data
insert into public.anonymous_uploads (category, session_id, description, files_count, files_metadata, uploaded_at) values
  (
    'accessories',
    gen_random_uuid(),
    'Designer handbag collection. Various styles and colors. All authentic, gently used.',
    1,
    '[{"name": "handbags.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=400&fit=crop", "size": 2293760}]',
    now() - interval '1 day'
  ),
  (
    'accessories',
    gen_random_uuid(),
    'Statement jewelry set. Gold necklace, earrings, and bracelet. Perfect for special occasions.',
    1,
    '[{"name": "gold-jewelry.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=400&fit=crop", "size": 2097152}]',
    now() - interval '2 days'
  ),
  (
    'accessories',
    gen_random_uuid(),
    'Luxury watch collection. Swiss timepieces, various brands. Well maintained with original boxes.',
    1,
    '[{"name": "luxury-watches.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=400&fit=crop", "size": 2048000}]',
    now() - interval '3 days'
  ),
  (
    'accessories',
    gen_random_uuid(),
    'Wedding accessories bundle. Veil, tiara, gloves, and shoes. Ivory color set.',
    1,
    '[{"name": "wedding-accessories.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1511285560982-1351cdeb9821?w=600&h=400&fit=crop", "size": 1992294}]',
    now() - interval '4 days'
  );

-- Additional mixed data for variety
insert into public.anonymous_uploads (category, session_id, description, files_count, files_metadata, uploaded_at) values
  (
    'dresses',
    gen_random_uuid(),
    'Bohemian style dress with floral patterns. Free size, comfortable for any outdoor event.',
    1,
    '[{"name": "boho-dress.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=800&fit=crop", "size": 1750000}]',
    now() - interval '5 days'
  ),
  (
    'cars',
    gen_random_uuid(),
    'Classic car available for photoshoots. 1960s model, pristine condition. Professional driver available.',
    1,
    '[{"name": "classic-car.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&h=400&fit=crop", "size": 2900000}]',
    now() - interval '5 days'
  ),
  (
    'accessories',
    gen_random_uuid(),
    'Sunglasses collection. Designer brands, UV protection, various styles for different face shapes.',
    1,
    '[{"name": "sunglasses.jpg", "type": "image", "url": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=400&fit=crop", "size": 1894400}]',
    now() - interval '5 days'
  );
