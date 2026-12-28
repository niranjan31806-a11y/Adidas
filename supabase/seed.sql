-- ============================================================================
-- adidas Storefront — Seed Data SQL
-- Run this AFTER supabase/schema.sql in the Supabase SQL Editor.
-- ============================================================================

-- 1. Categories
insert into public.categories (id, label, short_label, description, is_default)
values
  ('all', 'All Products', 'All', 'Complete collection across performance footwear, essential tees, and outerwear.', true),
  ('footwear', 'Footwear', 'Footwear', 'Engineered running, court, and trail silhouettes built for daily momentum.', true),
  ('men-tshirts', 'Men''s T-Shirts', 'Men''s Tees', 'Heavyweight organic cotton and breathable training tops cut for movement.', true),
  ('women-tshirts', 'Women''s T-Shirts', 'Women''s Tees', 'Tailored studio jersey and relaxed architectural staples in matte finishes.', true),
  ('jackets', 'Jackets', 'Jackets', 'Weather-ready technical shells, track jackets, and insulated layers.', true)
on conflict (id) do nothing;

-- 2. Products (13 items)
insert into public.products (
  id, sku, name, category_id, gender, price, original_price, badge, image, colors, sizes, stock, fit, material, description, highlights
)
values
  ('fw-001', 'ADI-UB-2601', 'Ultraboost Light 26', 'footwear', 'Unisex', 8999, null, 'Best Seller', '/images/shoe-runner.jpg',
   '[{"name":"Core Black / Cloud White","hex":"#111111"},{"name":"Slate Navy","hex":"#28425B"},{"name":"Forest Olive","hex":"#3E5238"}]'::jsonb,
   '["UK 6","UK 7","UK 8","UK 9","UK 10","UK 11"]'::jsonb, 28, 'True to size',
   'Primeknit+ breathable upper, Continental rubber outsole',
   'Engineered for responsive daily mileage, pairing a lighter-density cushioned midsole with an adaptive knit upper.',
   '["High-return lightweight midsole geometry","Seamless engineered knit collar","Wet-and-dry grip Continental rubber outsole","Weight: 294 g (size UK 8.5)"]'::jsonb),

  ('fw-002', 'ADI-SC-1972', 'Court Classic Leather Low', 'footwear', 'Unisex', 4999, 5999, 'Sale', '/images/shoe-court.jpg',
   '[{"name":"Cloud White / Core Black","hex":"#E5E5E5"},{"name":"Warm Sand","hex":"#A88B68"},{"name":"Steel Blue","hex":"#385570"}]'::jsonb,
   '["UK 6","UK 7","UK 8","UK 9","UK 10","UK 11"]'::jsonb, 34, 'True to size',
   'Full-grain matte leather upper, gum rubber cupsole',
   'A crisp archival low-top refined in smooth matte leather with understated black side stripes and a durable gum rubber cupsole.',
   '["Full-grain smooth leather upper","Tonal leather lining for clean structure","Abrasion-resistant gum rubber cupsole","Reinforced heel counter for lasting shape"]'::jsonb),

  ('fw-003', 'ADI-TR-4402', 'Terrex Ridge Trail GTX', 'footwear', 'Men', 7499, null, 'New', '/images/shoe-runner.jpg',
   '[{"name":"Olive Charcoal / Bone","hex":"#4B5043"},{"name":"Rust Terracotta","hex":"#8A4B38"}]'::jsonb,
   '["UK 7","UK 8","UK 9","UK 10","UK 11","UK 12"]'::jsonb, 14, 'Runs slightly snug — half size up for thick socks',
   'Ripstop waterproof membrane mesh, lugged rubber sole',
   'Built for wet technical trails and unpredictable weather, featuring a waterproof membrane upper and deep traction lugs.',
   '["Weatherproof ripstop mesh construction","Protective toe cap and rock plate","5 mm multi-directional traction lugs","Quick-lock flat webbing laces"]'::jsonb),

  ('fw-004', 'ADI-AD-8810', 'Adizero Tempo Pro', 'footwear', 'Women', 6799, null, 'Limited', '/images/shoe-court.jpg',
   '[{"name":"Core Black / Ash","hex":"#1A1A1A"},{"name":"Chalk White","hex":"#F0F0F0"}]'::jsonb,
   '["UK 4","UK 5","UK 6","UK 7","UK 8"]'::jsonb, 6, 'Precision race fit',
   'Ultralight monomesh upper, dual-density foam',
   'Tuned for tempo runs and interval sessions, combining a razor-thin ventilated upper with firm forefoot propulsion.',
   '["Featherweight monomesh upper","Responsive dual-density midsole","8 mm heel-to-toe drop","Reflective subtle heel trim"]'::jsonb),

  ('mt-001', 'ADI-MT-1104', 'Essentials Heavyweight Crew Tee', 'men-tshirts', 'Men', 1499, null, 'Best Seller', '/images/tee-men-black.jpg',
   '[{"name":"Jet Black","hex":"#0D0D0D"},{"name":"Burgundy","hex":"#6E2934"},{"name":"Forest Olive","hex":"#3E5238"}]'::jsonb,
   '["S","M","L","XL","XXL"]'::jsonb, 52, 'Regular structured fit',
   '100% combed organic cotton (240 gsm)',
   'An architectural everyday crewneck crafted from 240 gsm combed cotton jersey that holds its collar tension wash after wash.',
   '["240 gsm heavyweight single jersey","Double-needle reinforced collar rib","Pre-shrunk matte pigment dye finish","Subtle tonal shoulder taping"]'::jsonb),

  ('mt-002', 'ADI-MT-2208', 'Aeroready Training Tee', 'men-tshirts', 'Men', 999, 1299, 'Sale', '/images/tee-women-stone.jpg',
   '[{"name":"Optic White","hex":"#F3F3F3"},{"name":"Steel Blue","hex":"#385570"}]'::jsonb,
   '["S","M","L","XL"]'::jsonb, 41, 'Athletic slim fit',
   '100% recycled moisture-wicking polyester mesh',
   'Designed for high-output gym sessions and outdoor conditioning with engineered back ventilation zones.',
   '["Rapid moisture-wicking interlock fabric","Targeted underarm gusset for mobility","Zero-chafe flatlock shoulder seams","Made with 100% recycled yarns"]'::jsonb),

  ('mt-003', 'ADI-MT-3319', 'Studio Structured Knit Tee', 'men-tshirts', 'Men', 1899, null, 'New', '/images/tee-men-black.jpg',
   '[{"name":"Carbon Black","hex":"#1C1C1C"},{"name":"Bone White","hex":"#E8E6E1"}]'::jsonb,
   '["S","M","L","XL"]'::jsonb, 19, 'Relaxed dropped shoulder',
   '68% organic cotton, 32% recycled nylon pique',
   'Elevated minimalist silhouette cut with slightly dropped shoulders and a dry-hand technical pique texture.',
   '["Crisp structured cotton-nylon blend","Split side hem for clean layering","Minimal matte tonal branding","Breathable open-knit back yoke"]'::jsonb),

  ('wt-001', 'ADI-WT-1021', 'FormFit Studio Crew Tee', 'women-tshirts', 'Women', 1299, null, 'Best Seller', '/images/tee-men-black.jpg',
   '[{"name":"Dark Slate","hex":"#3D4245"},{"name":"Core Black","hex":"#111111"}]'::jsonb,
   '["XS","S","M","L","XL"]'::jsonb, 37, 'Fitted contoured silhouette',
   '82% recycled polyester, 18% elastane matte jersey',
   'A sleek contoured studio t-shirt with four-way matte stretch and soft brushed interior seam finishes.',
   '["Four-way stretch matte jersey","Sweat-wicking quick-dry finish","High minimalist crewneck line","Anti-roll bound bottom hem"]'::jsonb),

  ('wt-002', 'ADI-WT-2045', 'Originals Relaxed Boxy Tee', 'women-tshirts', 'Women', 1599, 1999, 'Sale', '/images/tee-women-stone.jpg',
   '[{"name":"Warm Stone","hex":"#CFC7BA"},{"name":"Chalk White","hex":"#F2F0EC"}]'::jsonb,
   '["XS","S","M","L"]'::jsonb, 22, 'Relaxed cropped-waist fit',
   '100% heavyweight organic cotton (220 gsm)',
   'Clean boxy tailoring in warm neutral stone jersey, finished with structured mid-bicep sleeves.',
   '["220 gsm organic cotton drape","Clean architectural boxy cut","Breathable matte natural weave","Pre-washed for soft day-one feel"]'::jsonb),

  ('wt-003', 'ADI-WT-3089', 'Run Lite Seamless Tee', 'women-tshirts', 'Women', 949, null, 'New', '/images/tee-women-stone.jpg',
   '[{"name":"Charcoal Slate","hex":"#4B4E52"},{"name":"Pure White","hex":"#F5F5F5"}]'::jsonb,
   '["XS","S","M","L"]'::jsonb, 9, 'Regular active fit',
   'Ultralight seamless knit recycled nylon blend',
   'Engineered with body-mapped micro-perforations across the shoulders and spine for airflow.',
   '["Seamless tubular knit construction","Body-mapped ventilation panels","Featherweight feel at 105 g","Odor-resistant finish"]'::jsonb),

  ('jk-001', 'ADI-JK-5001', 'StormGuard Technical Shell Jacket', 'jackets', 'Unisex', 6499, null, 'Best Seller', '/images/jacket-track.jpg',
   '[{"name":"Matte Black","hex":"#121212"},{"name":"Slate Navy","hex":"#28425B"},{"name":"Burgundy","hex":"#6E2934"}]'::jsonb,
   '["XS","S","M","L","XL"]'::jsonb, 16, 'Relaxed layering fit',
   '3-layer waterproof windproof matte shell',
   'A fully seam-sealed architectural shell jacket engineered to block heavy wind and rain without trapping heat.',
   '["Fully taped 3-layer weatherproof shell","AquaGuard matte storm zippers","Adjustable structured hood visor","Hidden zip chest security pocket"]'::jsonb),

  ('jk-002', 'ADI-JK-5120', 'Archive Full-Zip Track Jacket', 'jackets', 'Men', 3999, 4699, 'Sale', '/images/jacket-track.jpg',
   '[{"name":"Midnight Navy / White","hex":"#1B2436"},{"name":"Forest Olive / White","hex":"#3E5238"}]'::jsonb,
   '["S","M","L","XL","XXL"]'::jsonb, 25, 'Regular tailored fit',
   'Recycled double-knit matte interlock tricot',
   'The iconic stand-collar track silhouette updated in dense matte interlock fabric with crisp contrast shoulder stripes.',
   '["Structured stand-up rib collar","Crisp tonal parallel shoulder stripes","Two concealed zippered welt pockets","Ribbed cuffs and hem lock in fit"]'::jsonb),

  ('jk-003', 'ADI-JK-5284', 'City Metro Packable Windbreaker', 'jackets', 'Women', 3499, null, 'New', '/images/jacket-track.jpg',
   '[{"name":"Obsidian Black","hex":"#1A1A1A"},{"name":"Stone Grey","hex":"#9CA3AF"}]'::jsonb,
   '["XS","S","M","L"]'::jsonb, 11, 'Slightly cropped relaxed fit',
   'Water-repellent crinkle recycled nylon',
   'Lightweight everyday wind protection that folds cleanly into its own zippered pocket.',
   '["DWR water-repellent matte nylon","Self-packing internal zip pouch","Two-way matte black front zipper","Internal bungee hem adjustment"]'::jsonb)
on conflict (id) do nothing;

-- 3. Promo Codes
insert into public.promo_codes (code, title, description, discount_type, discount_value, min_order_amount, active)
values
  ('ADIDAS15', '15% Off Storewide', 'Enjoy 15% off across all categories with no minimum order.', 'percent', 15, 0, true),
  ('WELCOME500', 'Flat ₹500 Off', 'Save ₹500 instantly on orders of ₹2,500 or above.', 'flat', 500, 2500, true)
on conflict (code) do nothing;

-- 4. Sample Reviews
insert into public.reviews (id, product_id, author, rating, title, comment, size_purchased, review_date, verified, helpful, status)
values
  ('rev-101', 'fw-001', 'Marcus Chen', 5, 'Best daily trainer rotation upgrade', 'Logged 85 km in these so far. Zero heel slip and noticeably snappier cushioning.', 'UK 9', '2026-11-14', true, 24, 'approved'),
  ('rev-102', 'fw-001', 'Priya Nair', 4, 'Clean monochrome look, firm lockdown', 'Great for treadmill workouts and travel walking. Half-size up for thicker socks.', 'UK 7', '2026-11-28', true, 11, 'approved'),
  ('rev-103', 'fw-002', 'Daniel Brooks', 5, 'Sharp silhouette that pairs with everything', 'The matte leather breaks in fast and holds its clean low-top shape.', 'UK 10', '2026-10-30', true, 19, 'approved'),
  ('rev-104', 'fw-003', 'Hannah Lindqvist', 5, 'Reliable traction on wet rock', 'Feet stayed completely dry through shallow crossings and the lugs gripped wet shale.', 'UK 8', '2026-12-01', true, 14, 'approved'),
  ('rev-105', 'mt-001', 'Rohan Kulkarni', 5, 'Substantial cotton weight, collar stays flat', 'The 240 gsm jersey hangs cleanly with zero collar rippling after eight washes.', 'L', '2026-11-19', true, 31, 'approved'),
  ('rev-106', 'mt-002', 'Jordan Patel', 4, 'Dries remarkably fast during conditioning', 'Super breathable across the upper back. Runs slightly fitted through the chest.', 'M', '2026-11-05', true, 8, 'approved'),
  ('rev-107', 'wt-001', 'Elena Gomez', 5, 'Matte finish looks refined in and out of the studio', 'Stays tucked and never rolls up during mobility sessions.', 'S', '2026-11-22', true, 17, 'approved'),
  ('rev-108', 'wt-002', 'Sophia Meyer', 5, 'Perfect boxy proportion', 'The stone shade looks clean with tailored trousers or training tights.', 'M', '2026-12-03', true, 12, 'approved'),
  ('rev-109', 'jk-001', 'Liam O''Connor', 5, 'Built like proper technical outerwear', 'Caught in a steady downpour commuting by bike and stayed totally dry underneath.', 'L', '2026-11-09', true, 27, 'approved'),
  ('rev-110', 'jk-002', 'Kenji Watanabe', 5, 'Crisp tailoring on a classic track jacket', 'The double-knit interlock has a clean structured sheen-free finish.', 'M', '2026-12-06', true, 9, 'approved')
on conflict (id) do nothing;

-- 5. Initial Activity Log
insert into public.activity_logs (id, type, actor, message)
values
  ('act-seed-1', 'order', 'Elena Gomez', 'Placed Order ORD-2026-9118 for ₹4,798 (UPI)'),
  ('act-seed-2', 'order', 'Alex Rivera', 'Order ORD-2026-9102 shipped — status updated to In Transit'),
  ('act-seed-3', 'review', 'Kenji Watanabe', 'Published 5-star review on Archive Full-Zip Track Jacket'),
  ('act-seed-4', 'inventory', 'Store Administrator', 'Restocked Ultraboost Light 26 inventory to 28 units'),
  ('act-seed-5', 'user', 'Alex Rivera', 'Topped up adidas Wallet with ₹7,498 via UPI')
on conflict (id) do nothing;
