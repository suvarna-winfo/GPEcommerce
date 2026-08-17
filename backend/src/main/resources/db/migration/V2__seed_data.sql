-- Seed serviceable pincodes for local/demo use
INSERT INTO serviceable_pincodes (pincode, is_serviceable, estimated_delivery_days) VALUES
    ('400001', true, 3),
    ('110001', true, 4),
    ('560001', true, 4),
    ('600001', true, 5);

-- Seed an initial admin-configured gold rate fallback for each karatage
INSERT INTO gold_rates (karatage, rate_per_gram, source) VALUES
    ('24K', 7250.00, 'ADMIN_CONFIGURED'),
    ('22K', 6650.00, 'ADMIN_CONFIGURED'),
    ('18K', 5450.00, 'ADMIN_CONFIGURED');
