-- Replaces the whole gift catalogue with the new points list.
-- Safe to re-run. Run once against the live MySQL database.
--
-- Old gifts that already have redemption requests cannot be deleted (claim
-- history references them), so they are archived and hidden instead.

START TRANSACTION;

-- 1. Remove old gifts that were never claimed.
DELETE g FROM gift_catalogue g
  LEFT JOIN redemption_requests r ON r.gift_id = g.id
 WHERE r.id IS NULL
   AND g.gift_code NOT IN (
     'cash','tiffin','press','home-mixer','dinner-set-steel','glue-mixer','granite-cutter',
     'gas-stove-3b','washing-machine','cooler','fridge','android-mobile','electric-scooty'
   );

-- 2. Archive and hide old gifts that still have claim history.
UPDATE gift_catalogue
   SET status = 'archived', is_visible = 0, is_featured = 0, redemption_enabled = 0
 WHERE gift_code NOT IN (
   'cash','tiffin','press','home-mixer','dinner-set-steel','glue-mixer','granite-cutter',
   'gas-stove-3b','washing-machine','cooler','fridge','android-mobile','electric-scooty'
 );

-- 3. Add / update the new gifts.
INSERT INTO gift_catalogue (gift_code, name, category, description, image_url, required_points, display_order, status, is_visible, redemption_enabled) VALUES
  ('cash',             'Cash',                      'Cash',        'Claim cash for your points. 1 point = ₹1. Minimum 100 points.', '/images/gifts/cash.png',             100,   0,  'active', 1, 1),
  ('tiffin',           'Tiffin',                    'Kitchen',     'Premium insulated multi-tier lunch box with carry bag.',      '/images/gifts/tiffin-luxury.png',            300,   1,  'active', 1, 1),
  ('press',            'Press',                     'Appliances',  'Electric clothes iron (press) with non-stick soleplate.',      '/images/gifts/press.png',             500,   2,  'active', 1, 1),
  ('home-mixer',       'Home Mixer',                'Kitchen',     'Mixer grinder with stainless steel jars.',                     '/images/gifts/home-mixer.png',        1500,  3,  'active', 1, 1),
  ('dinner-set-steel', 'Dinner Set Steel',          'Kitchen',     'Stainless steel dinner set for the family.',                   '/images/gifts/dinner-set-luxury.png',  2000,  4,  'active', 1, 1),
  ('glue-mixer',       'Glue Mixer',                'Tools',       'Heavy-duty paddle mixer for tile adhesive, grout and putty.',  '/images/gifts/glue-mixer.png',        2500,  5,  'active', 1, 1),
  ('granite-cutter',   'Granite Cutter',            'Tools',       'Electric marble and granite cutter with diamond blade.',       '/images/gifts/granite-cutter.png',    3500,  6,  'active', 1, 1),
  ('gas-stove-3b',     'Gas Stove 3 Burner Glass',  'Kitchen',     'Toughened glass top 3 burner LPG gas stove.',                  '/images/gifts/gas-stove.png',         4500,  7,  'active', 1, 1),
  ('washing-machine',  'Washing Machine',           'Appliances',  'Automatic washing machine.',                                   '/images/gifts/washing-machine-red.png',   8000,  8,  'active', 1, 1),
  ('cooler',           'Cooler',                    'Appliances',  'Air cooler for home.',                                         '/images/gifts/cooler-blue.png',            10000, 9,  'active', 1, 1),
  ('fridge',           'Fridge',                    'Appliances',  'Refrigerator for home.',                                       '/images/gifts/refrigerator.png',      15000, 10, 'active', 1, 1),
  ('android-mobile',   'Android Mobile',            'Electronics', 'Android smartphone.',                                          '/images/gifts/mobile-phone.png',      20000, 11, 'active', 1, 1),
  ('electric-scooty',  'Electric Scooty',           'Vehicles',    'Electric scooty. Registration charges extra.',                 '/images/gifts/electric-scooty.png',   40000, 12, 'active', 1, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  description = VALUES(description),
  image_url = VALUES(image_url),
  required_points = VALUES(required_points),
  display_order = VALUES(display_order),
  status = 'active',
  is_visible = 1,
  redemption_enabled = 1;

-- 4. Unlimited stock for any gift that has no stock row yet.
INSERT IGNORE INTO gift_availability (gift_id, total_quantity)
  SELECT id, NULL FROM gift_catalogue;

COMMIT;
