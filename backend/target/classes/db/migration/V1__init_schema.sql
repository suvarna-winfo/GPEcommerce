-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum Types
CREATE TYPE metal_type_enum AS ENUM ('GOLD', 'SILVER');
CREATE TYPE karatage_enum AS ENUM ('18K', '22K', '24K');
CREATE TYPE making_charge_type_enum AS ENUM ('FIXED', 'PERCENTAGE');
CREATE TYPE gold_rate_source_enum AS ENUM ('LIVE_FEED', 'ADMIN_CONFIGURED');
CREATE TYPE cart_status_enum AS ENUM ('ACTIVE', 'LOCKED', 'EXPIRED', 'CONVERTED');
CREATE TYPE order_status_enum AS ENUM ('PAYMENT_PENDING', 'PAID', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED');
CREATE TYPE payment_mode_enum AS ENUM ('CARD', 'UPI', 'NETBANKING', 'EMI');
CREATE TYPE payment_status_enum AS ENUM ('INITIATED', 'SUCCESS', 'FAILED');
CREATE TYPE tracking_status_enum AS ENUM ('ORDERED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'TRANSIT_EXCEPTION');

-- customers
CREATE TABLE customers (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    phone       VARCHAR(15) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    pan_number  VARCHAR(10),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_customers_pan_format CHECK (pan_number IS NULL OR pan_number ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$')
);

-- addresses
CREATE TABLE addresses (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    line1       VARCHAR(200) NOT NULL,
    line2       VARCHAR(200),
    city        VARCHAR(100) NOT NULL,
    state       VARCHAR(100) NOT NULL,
    pincode     VARCHAR(6) NOT NULL,
    is_default  BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT chk_addresses_pincode_format CHECK (pincode ~ '^[0-9]{6}$')
);
CREATE INDEX idx_addresses_customer_id ON addresses(customer_id);

-- products
CREATE TABLE products (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku                  VARCHAR(60) NOT NULL UNIQUE,
    name                 VARCHAR(200) NOT NULL,
    category             VARCHAR(100) NOT NULL,
    metal_type           metal_type_enum NOT NULL,
    karatage             karatage_enum NOT NULL,
    gross_weight         NUMERIC(10, 3) NOT NULL CHECK (gross_weight > 0),
    stone_weight         NUMERIC(10, 3) NOT NULL DEFAULT 0 CHECK (stone_weight >= 0),
    making_charge_type   making_charge_type_enum NOT NULL,
    making_charge_value  NUMERIC(12, 2) NOT NULL CHECK (making_charge_value >= 0),
    stone_charge         NUMERIC(12, 2) NOT NULL DEFAULT 0,
    stock_quantity       INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    images               JSONB,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_category_karatage ON products(category, karatage);

-- gold_rates
CREATE TABLE gold_rates (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    karatage       karatage_enum NOT NULL,
    rate_per_gram  NUMERIC(12, 2) NOT NULL CHECK (rate_per_gram > 0),
    source         gold_rate_source_enum NOT NULL,
    effective_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_gold_rates_karatage_effective_at ON gold_rates(karatage, effective_at DESC);

-- carts
CREATE TABLE carts (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id            UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    status                 cart_status_enum NOT NULL DEFAULT 'ACTIVE',
    price_lock_expires_at  TIMESTAMPTZ,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_carts_customer_id ON carts(customer_id);

-- cart_items
CREATE TABLE cart_items (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id            UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id         UUID NOT NULL REFERENCES products(id),
    quantity           INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 5),
    locked_unit_price  NUMERIC(12, 2),
    CONSTRAINT uq_cart_items_cart_product UNIQUE (cart_id, product_id)
);

-- orders
CREATE TABLE orders (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number      VARCHAR(40) NOT NULL UNIQUE,
    customer_id       UUID NOT NULL REFERENCES customers(id),
    address_id        UUID NOT NULL REFERENCES addresses(id),
    transaction_date  TIMESTAMPTZ NOT NULL DEFAULT now(),
    status            order_status_enum NOT NULL DEFAULT 'PAYMENT_PENDING',
    subtotal_amount   NUMERIC(14, 2) NOT NULL,
    gst_amount        NUMERIC(14, 2) NOT NULL,
    total_amount      NUMERIC(14, 2) NOT NULL,
    pan_number        VARCHAR(10),
    CONSTRAINT chk_orders_pan_required CHECK (total_amount <= 200000 OR pan_number IS NOT NULL)
);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);

-- order_items
CREATE TABLE order_items (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id       UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id     UUID NOT NULL REFERENCES products(id),
    quantity       INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 5),
    unit_price     NUMERIC(12, 2) NOT NULL,
    making_charge  NUMERIC(12, 2) NOT NULL,
    gst_amount     NUMERIC(12, 2) NOT NULL
);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- payments
CREATE TABLE payments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    payment_mode            payment_mode_enum NOT NULL,
    gateway_transaction_id  VARCHAR(100),
    status                  payment_status_enum NOT NULL DEFAULT 'INITIATED',
    paid_at                 TIMESTAMPTZ
);
CREATE INDEX idx_payments_order_id ON payments(order_id);

-- shipments
CREATE TABLE shipments (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                  UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    courier_partner           VARCHAR(100) NOT NULL,
    waybill_number            VARCHAR(60) NOT NULL UNIQUE,
    tracking_status           tracking_status_enum NOT NULL DEFAULT 'ORDERED',
    estimated_delivery_date   DATE
);
CREATE INDEX idx_shipments_order_id ON shipments(order_id);

-- serviceable_pincodes
CREATE TABLE serviceable_pincodes (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pincode                   VARCHAR(6) NOT NULL UNIQUE,
    is_serviceable            BOOLEAN NOT NULL DEFAULT true,
    estimated_delivery_days   INTEGER NOT NULL DEFAULT 5,
    CONSTRAINT chk_serviceable_pincodes_format CHECK (pincode ~ '^[0-9]{6}$')
);
