-- This script seeds the database with dummy data
-- Run this after creating the schema and RLS policies

-- First, create a function to get or create a user profile
CREATE OR REPLACE FUNCTION create_user_profile(
    user_id UUID,
    user_email TEXT,
    user_username TEXT DEFAULT NULL,
    user_is_admin BOOLEAN DEFAULT false
) RETURNS UUID AS $$
DECLARE
    profile_id UUID;
BEGIN
    INSERT INTO public.users (id, email, username, is_admin)
    VALUES (user_id, user_email, user_username, user_is_admin)
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        username = COALESCE(EXCLUDED.username, users.username),
        is_admin = EXCLUDED.is_admin
    RETURNING id INTO profile_id;
    RETURN profile_id;
END;
$$ LANGUAGE plpgsql;

-- Note: In production, you would create these users through Supabase Auth first
-- For now, we'll use placeholder UUIDs that you'll need to replace with actual auth user IDs
-- Admin user (replace with actual UUID from auth.users)
DO $$
DECLARE
    admin_user_id UUID := '00000000-0000-0000-0000-000000000001';
    regular_user_id UUID := '00000000-0000-0000-0000-000000000002';
BEGIN
    -- Create admin user profile (you need to create this user in Supabase Auth first)
    PERFORM create_user_profile(
        admin_user_id,
        'admin@blacklegacy.com',
        'admin',
        true
    );
    
    -- Create regular user profile
    PERFORM create_user_profile(
        regular_user_id,
        'user@blacklegacy.com',
        'testuser',
        false
    );
END $$;

-- Insert categories
INSERT INTO public.categories (name)
VALUES
    ('Hoodies'),
    ('Shirts'),
    ('Hats'),
    ('Pants'),
    ('Accessories')
ON CONFLICT (name) DO NOTHING;

-- Insert colors
INSERT INTO public.colors (name, hex_code)
VALUES
    ('Black', '#000000'),
    ('Dark Gray', '#333333'),
    ('Blood Red', '#8B0000'),
    ('Deep Purple', '#4B0082'),
    ('Charcoal', '#36454F'),
    ('Midnight Blue', '#191970')
ON CONFLICT (name) DO NOTHING;

-- Insert products
INSERT INTO public.products (name, description, price, images, is_active)
VALUES
    ('Gothic Shadow Hoodie', 'A dark, elegant hoodie with gothic patterns', 89.99, ARRAY['placeholder.png'], true),
    ('Raven''s Call T-Shirt', 'A sleek black t-shirt with minimalist gothic design', 39.99, ARRAY['placeholder.png'], true),
    ('Vampire''s Crown Hat', 'A stylish black hat with silver accents', 49.99, ARRAY['placeholder.png'], true),
    ('Nightside Pants', 'Comfortable black pants perfect for the gothic aesthetic', 69.99, ARRAY['placeholder.png'], true),
    ('Shadow Dagger Necklace', 'A mysterious pendant necklace', 24.99, ARRAY['placeholder.png'], true),
    ('Graveyard Boots', 'Sturdy boots for your darkest adventures', 129.99, ARRAY['placeholder.png'], true)
ON CONFLICT DO NOTHING;

-- Link products to categories
INSERT INTO public.product_categories (product_id, category_id)
SELECT 
    p.id,
    c.id
FROM public.products p
CROSS JOIN public.categories c
WHERE 
    (p.name = 'Gothic Shadow Hoodie' AND c.name = 'Hoodies') OR
    (p.name = 'Raven''s Call T-Shirt' AND c.name = 'Shirts') OR
    (p.name = 'Vampire''s Crown Hat' AND c.name = 'Hats') OR
    (p.name = 'Nightside Pants' AND c.name = 'Pants') OR
    (p.name = 'Shadow Dagger Necklace' AND c.name = 'Accessories') OR
    (p.name = 'Graveyard Boots' AND c.name = 'Accessories')
ON CONFLICT DO NOTHING;

-- Insert stock for products
INSERT INTO public.stock (product_id, size, color_id, quantity)
SELECT 
    p.id,
    size_val::size_enum,
    c.id,
    50 + floor(random() * 50)::int -- Random quantity between 50-100
FROM public.products p
CROSS JOIN public.colors c
CROSS JOIN unnest(ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']) AS size_val
WHERE 
    p.name IN ('Gothic Shadow Hoodie', 'Raven''s Call T-Shirt', 'Nightside Pants')
ON CONFLICT DO NOTHING;

-- Insert stock for accessories (one size)
INSERT INTO public.stock (product_id, size, color_id, quantity)
SELECT 
    p.id,
    'M'::size_enum,
    c.id,
    30 + floor(random() * 20)::int
FROM public.products p
CROSS JOIN public.colors c
WHERE 
    p.name IN ('Vampire''s Crown Hat', 'Shadow Dagger Necklace', 'Graveyard Boots')
    AND c.name = 'Black'
ON CONFLICT DO NOTHING;

-- Insert some cart items for the regular user (optional)
-- Note: Replace with actual user_id from auth.users
INSERT INTO public.cart (user_id, product_id, size, color_id, quantity)
SELECT 
    '00000000-0000-0000-0000-000000000002'::UUID,
    p.id,
    'M'::size_enum,
    c.id,
    1
FROM public.products p
JOIN public.colors c ON c.name = 'Black'
WHERE p.name = 'Gothic Shadow Hoodie'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Insert some sample transactions (optional)
INSERT INTO public.transactions (user_id, product_id, size, color_id, quantity, unit_price, total_price, paystack_id)
SELECT 
    '00000000-0000-0000-0000-000000000002'::UUID,
    p.id,
    'L'::size_enum,
    c.id,
    2,
    p.price,
    p.price * 2,
    'test_paystack_' || generate_random_uuid()
FROM public.products p
JOIN public.colors c ON c.name = 'Black'
WHERE p.name = 'Raven''s Call T-Shirt'
LIMIT 1
ON CONFLICT DO NOTHING;

