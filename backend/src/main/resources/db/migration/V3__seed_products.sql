-- Seed sample catalog products for local/demo use.
-- Karatage values match karatage_enum ('18K','22K','24K'); metal_type matches metal_type_enum.
-- images is JSONB: a JSON array of image URLs.

INSERT INTO products
    (sku, name, category, metal_type, karatage, gross_weight, stone_weight,
     making_charge_type, making_charge_value, stone_charge, stock_quantity, images)
VALUES
    ('RNG-22K-001', 'Classic Gold Band Ring', 'Ring', 'GOLD', '22K',
     4.500, 0.000, 'PERCENTAGE', 8.00, 0.00, 25,
     '["https://placehold.co/600x600?text=Gold+Band+Ring"]'::jsonb),

    ('RNG-18K-002', 'Diamond Solitaire Ring', 'Ring', 'GOLD', '18K',
     3.800, 0.400, 'FIXED', 6500.00, 45000.00, 10,
     '["https://placehold.co/600x600?text=Solitaire+Ring"]'::jsonb),

    ('NCK-22K-001', 'Traditional Gold Necklace', 'Necklace', 'GOLD', '22K',
     28.750, 1.250, 'PERCENTAGE', 12.00, 8000.00, 5,
     '["https://placehold.co/600x600?text=Gold+Necklace"]'::jsonb),

    ('BNG-22K-001', 'Antique Finish Bangle (Pair)', 'Bangle', 'GOLD', '22K',
     16.200, 0.000, 'PERCENTAGE', 10.00, 0.00, 12,
     '["https://placehold.co/600x600?text=Gold+Bangle"]'::jsonb),

    ('EAR-18K-001', 'Floral Diamond Earrings', 'Earrings', 'GOLD', '18K',
     5.600, 0.800, 'FIXED', 5500.00, 62000.00, 8,
     '["https://placehold.co/600x600?text=Diamond+Earrings"]'::jsonb),

    ('PND-24K-001', '24K Gold Coin Pendant', 'Pendant', 'GOLD', '24K',
     8.000, 0.000, 'FIXED', 3500.00, 0.00, 20,
     '["https://placehold.co/600x600?text=Gold+Pendant"]'::jsonb),

    ('CHN-22K-001', 'Rope Chain 20 inch', 'Chain', 'GOLD', '22K',
     12.400, 0.000, 'PERCENTAGE', 9.50, 0.00, 15,
     '["https://placehold.co/600x600?text=Gold+Chain"]'::jsonb),

    ('BRC-22K-001', 'Beaded Gold Bracelet', 'Bracelet', 'GOLD', '22K',
     9.100, 0.150, 'PERCENTAGE', 11.00, 1200.00, 18,
     '["https://placehold.co/600x600?text=Gold+Bracelet"]'::jsonb),

    ('RNG-24K-003', 'Pure Gold Statement Ring', 'Ring', 'GOLD', '24K',
     6.750, 0.000, 'FIXED', 4200.00, 0.00, 9,
     '["https://placehold.co/600x600?text=24K+Ring"]'::jsonb),

    ('NCK-18K-002', 'Modern Pendant Necklace', 'Necklace', 'GOLD', '18K',
     11.300, 0.600, 'PERCENTAGE', 14.00, 15000.00, 7,
     '["https://placehold.co/600x600?text=Pendant+Necklace"]'::jsonb);
