# Technical Design Document

**Project Name:** E-Commerce Jewellery & Gold Purchasing Platform
**Version:** 1.0 (Full-Stack / FRD-Aligned)
**Tech Stack:** Spring Boot, PostgreSQL, React, PrimeReact, Tailwind CSS

---

### 2. Technical Stack & Justification
* **2.1 Core Framework:** Java 17, Spring Boot 3.x (Robustness & Type Safety)
* **2.2 State Management:** React Context API + React Query (Cart/Price-Lock state and Server-state caching)
* **2.3 Build Tool & Dev Server:** Maven (Backend) / Vite (Frontend)
* **2.4 UI Component Library:** PrimeReact (High-performance DataTables & Forms)
* **2.5 Routing:** React Router v6
* **2.6 Form Management:** React Hook Form (Validation alignment with FRD)
* **2.7 Utility Libraries:** Tailwind CSS (Styling), Axios (API Calls), Lombok (Boilerplate)

---

### 3. Application Architecture & Pattern
* **3.1 Design Pattern:** Layered Architecture (Controller → Service → Repository → Entity)
* **3.2 State Management Flow:** REST API → Axios → React State/React Query → PrimeReact Components.
* **3.3 Authentication & Authorization Flow:** JWT-based stateless authentication issued after login/OTP verification.
* **3.4 Project Folder Structure:**
    * **Backend:** `com.jewel.controller`, `com.jewel.service`, `com.jewel.repository`, `com.jewel.entity`, `com.jewel.dto`, `com.jewel.exception`.
    * **Frontend:** `src/components`, `src/features`, `src/services`, `src/hooks`, `src/context`, `src/pages`.
* **3.5 Coding Standards:** CamelCase for variables, PascalCase for Classes, `@RequiredArgsConstructor` for Dependency Injection.

---

### 4. Database Design (ER Model & Relations)
**[HIGH PRIORITY 1: Data Integrity]**

#### 4.1 Table: `customers`
* `id` (PK, UUID), `name` (String), `email` (String, Unique), `phone` (String, Unique), `pan_number` (String, 10, Nullable), `created_at` (Timestamp)

#### 4.2 Table: `addresses`
* `id` (PK, UUID), `customer_id` (FK → `customers.id`), `line1` (String), `line2` (String, Nullable), `city` (String), `state` (String), `pincode` (String, 6), `is_default` (Boolean)

#### 4.3 Table: `products`
* `id` (PK, UUID), `sku` (String, Unique), `name` (String), `category` (String), `metal_type` (Enum: `GOLD`, `SILVER`), `karatage` (Enum: `18K`, `22K`, `24K`), `gross_weight` (Decimal), `stone_weight` (Decimal), `making_charge_type` (Enum: `FIXED`, `PERCENTAGE`), `making_charge_value` (Decimal), `stone_charge` (Decimal), `stock_quantity` (Integer), `images` (Text/JSON), `created_at` (Timestamp)

#### 4.4 Table: `gold_rates`
* `id` (PK, UUID), `karatage` (Enum: `18K`, `22K`, `24K`), `rate_per_gram` (Decimal), `source` (Enum: `LIVE_FEED`, `ADMIN_CONFIGURED`), `effective_at` (Timestamp)

#### 4.5 Table: `carts`
* `id` (PK, UUID), `customer_id` (FK → `customers.id`), `status` (Enum: `ACTIVE`, `LOCKED`, `EXPIRED`, `CONVERTED`), `price_lock_expires_at` (Timestamp, Nullable), `created_at` (Timestamp)

#### 4.6 Table: `cart_items`
* `id` (PK, UUID), `cart_id` (FK → `carts.id`), `product_id` (FK → `products.id`), `quantity` (Integer), `locked_unit_price` (Decimal, Nullable)

#### 4.7 Table: `orders`
* `id` (PK, UUID)
* `order_number` (String, 40, Unique)
* `customer_id` (FK → `customers.id`)
* `address_id` (FK → `addresses.id`)
* `transaction_date` (Timestamp, Not Null)
* `status` (Enum: `PAYMENT_PENDING`, `PAID`, `PACKED`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`)
* `subtotal_amount` (Decimal), `gst_amount` (Decimal), `total_amount` (Decimal)
* `pan_number` (String, 10, Nullable — captured if `total_amount` > ₹2,00,000)

#### 4.8 Table: `order_items`
* `id` (PK, UUID), `order_id` (FK → `orders.id`), `product_id` (FK → `products.id`), `quantity` (Integer), `unit_price` (Decimal), `making_charge` (Decimal), `gst_amount` (Decimal)

#### 4.9 Table: `payments`
* `id` (PK, UUID), `order_id` (FK → `orders.id`), `payment_mode` (Enum: `CARD`, `UPI`, `NETBANKING`, `EMI`), `gateway_transaction_id` (String), `status` (Enum: `INITIATED`, `SUCCESS`, `FAILED`), `paid_at` (Timestamp, Nullable)

#### 4.10 Table: `shipments`
* `id` (PK, UUID), `order_id` (FK → `orders.id`), `courier_partner` (String), `waybill_number` (String, Unique), `tracking_status` (Enum: `ORDERED`, `PACKED`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `TRANSIT_EXCEPTION`), `estimated_delivery_date` (Date, Nullable)

#### 4.11 Table: `serviceable_pincodes`
* `id` (PK, UUID), `pincode` (String, 6, Unique), `is_serviceable` (Boolean), `estimated_delivery_days` (Integer)

#### 4.12 PostgreSQL DDL Script

```sql
-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto"; -- for gen_random_uuid()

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

-- 4.1 customers
CREATE TABLE customers (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    phone       VARCHAR(15) NOT NULL UNIQUE,
    pan_number  CHAR(10),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_customers_pan_format CHECK (pan_number IS NULL OR pan_number ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$')
);

-- 4.2 addresses
CREATE TABLE addresses (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    line1       VARCHAR(200) NOT NULL,
    line2       VARCHAR(200),
    city        VARCHAR(100) NOT NULL,
    state       VARCHAR(100) NOT NULL,
    pincode     CHAR(6) NOT NULL,
    is_default  BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT chk_addresses_pincode_format CHECK (pincode ~ '^[0-9]{6}$')
);
CREATE INDEX idx_addresses_customer_id ON addresses(customer_id);

-- 4.3 products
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

-- 4.4 gold_rates
CREATE TABLE gold_rates (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    karatage       karatage_enum NOT NULL,
    rate_per_gram  NUMERIC(12, 2) NOT NULL CHECK (rate_per_gram > 0),
    source         gold_rate_source_enum NOT NULL,
    effective_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_gold_rates_karatage_effective_at ON gold_rates(karatage, effective_at DESC);

-- 4.5 carts
CREATE TABLE carts (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id            UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    status                 cart_status_enum NOT NULL DEFAULT 'ACTIVE',
    price_lock_expires_at  TIMESTAMPTZ,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_carts_customer_id ON carts(customer_id);

-- 4.6 cart_items
CREATE TABLE cart_items (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id            UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id         UUID NOT NULL REFERENCES products(id),
    quantity           INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 5),
    locked_unit_price  NUMERIC(12, 2),
    CONSTRAINT uq_cart_items_cart_product UNIQUE (cart_id, product_id)
);

-- 4.7 orders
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
    pan_number        CHAR(10),
    CONSTRAINT chk_orders_pan_required CHECK (total_amount <= 200000 OR pan_number IS NOT NULL)
);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);

-- 4.8 order_items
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

-- 4.9 payments
CREATE TABLE payments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    payment_mode            payment_mode_enum NOT NULL,
    gateway_transaction_id  VARCHAR(100),
    status                  payment_status_enum NOT NULL DEFAULT 'INITIATED',
    paid_at                 TIMESTAMPTZ
);
CREATE INDEX idx_payments_order_id ON payments(order_id);

-- 4.10 shipments
CREATE TABLE shipments (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                  UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    courier_partner           VARCHAR(100) NOT NULL,
    waybill_number            VARCHAR(60) NOT NULL UNIQUE,
    tracking_status           tracking_status_enum NOT NULL DEFAULT 'ORDERED',
    estimated_delivery_date   DATE
);
CREATE INDEX idx_shipments_order_id ON shipments(order_id);

-- 4.11 serviceable_pincodes
CREATE TABLE serviceable_pincodes (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pincode                   CHAR(6) NOT NULL UNIQUE,
    is_serviceable            BOOLEAN NOT NULL DEFAULT true,
    estimated_delivery_days   INTEGER NOT NULL DEFAULT 5,
    CONSTRAINT chk_serviceable_pincodes_format CHECK (pincode ~ '^[0-9]{6}$')
);
```

---

### 5. API Specifications (The Integration Contract)
**[HIGH PRIORITY 2: Frontend-Backend Alignment]**

#### 5.1 Base URL: `/api/v1`

#### 5.2 Endpoints

**1. Get Live Gold Rates (Read)**
* **Method:** `GET`
* **Path:** `/pricing/gold-rate`
* **Success Response (200 OK):** `Array<GoldRateDTO>` (per karatage, refreshed every 5 minutes per FR-01)

**2. Search / Browse Products (Read)**
* **Method:** `GET`
* **Path:** `/products/search`
* **Query Params:** `category`, `metalType`, `karatage`, `minPrice`, `maxPrice`, `page`, `size`
* **Success Response (200 OK):** `Page<ProductDTO>`

**3. Get Product Details (Read)**
* **Method:** `GET`
* **Path:** `/products/{id}`
* **Success Response (200 OK):** `ProductDetailsDTO` (includes computed price breakdown: metal cost, making charge, stone charge, GST)

**4. Add Item to Cart (Write)**
* **Method:** `POST`
* **Path:** `/cart/items`
* **Request Body (AddToCartRequestDTO):**
```json
{
  "productId": "uuid-string",
  "quantity": 1
}
```
* **Success Response (201 Created):** `CartDTO` (includes `priceLockExpiresAt` set to now + 10 minutes per FR-03)
* **Error Response (400 Bad Request):** If stock is unavailable (e.g., "Item out of stock").

**5. Check Pincode Serviceability (Read)**
* **Method:** `GET`
* **Path:** `/logistics/serviceability/{pincode}`
* **Success Response (200 OK):** `{ "serviceable": true, "estimatedDeliveryDays": 4 }`
* **Error Response (400 Bad Request):** If pincode format invalid.

**6. Create Order / Checkout (Write - CORE FEATURE)**
* **Method:** `POST`
* **Path:** `/orders`
* **Request Body (OrderRequestDTO):**
```json
{
  "cartId": "uuid-string",
  "addressId": "uuid-string",
  "panNumber": null,
  "paymentMode": "UPI"
}
```
* **Success Response (201 Created):** The created `OrderDTO` in `PAYMENT_PENDING` status.
* **Error Response (400 Bad Request):** If validation fails (e.g., "PAN Card is mandatory for orders above ₹2,00,000", "Price lock expired", "Pincode not serviceable").

**7. Process Payment Callback (Write)**
* **Method:** `POST`
* **Path:** `/orders/{id}/payment-callback`
* **Body:** `{ "gatewayTransactionId": "txn-123", "status": "SUCCESS" }`
* **Success Response:** `200 OK` — updates `orders.status` to `PAID`, generates invoice, dispatches to logistics API.

**8. Get Order Tracking (Read)**
* **Method:** `GET`
* **Path:** `/orders/{id}/tracking`
* **Success Response (200 OK):** `TrackingDTO` (shipment status timeline: Ordered → Packed → Shipped → Out for Delivery → Delivered)

**9. Get Order History (Read)**
* **Method:** `GET`
* **Path:** `/orders/search`
* **Query Params:** `customerId`, `status`, `startDate`, `endDate`
* **Success Response (200 OK):** `Array<OrderSummaryDTO>`

---

### 6. Frontend UI Component Mapping
**[HIGH PRIORITY 3: Exact Value Accuracy]**

| Feature | PrimeReact Component | Logic / Tailwind Class |
| :--- | :--- | :--- |
| **Live Gold Rate Ticker** | Custom Component | Polled via React Query `refetchInterval` (5 min), displayed in header. |
| **Product Filters** | `Dropdown`, `Slider` | Karatage, metal type, price range filters bound to query params. |
| **Product Listing** | `DataView` / Grid | `paginator`, `rows={12}`, lazy loading. |
| **Price Breakdown Widget** | Custom Component | Displays Metal Cost + Making Charge + Stone Charge + GST. |
| **Add to Cart Button** | `Button` | `icon="pi pi-shopping-cart"`, disabled if `stock = 0`. |
| **Price-Lock Timer** | Custom Component | Countdown from `priceLockExpiresAt`; triggers refresh prompt on expiry. |
| **Checkout Form** | `InputText`, `Dropdown`, `RadioButton` | Bound to `react-hook-form`; PAN field conditionally rendered. |
| **Order Status Visuals** | `Tag` | `PAID` → `severity="success"`; `PAYMENT_PENDING` → `severity="warning"`; `CANCELLED` → `severity="danger"`. |
| **Order Tracking Timeline** | `Steps` / `Timeline` | Maps to `TrackingDTO` status sequence. |
| **My Orders Table** | `DataTable` | `paginator`, `rows={10}`, `sortable`. |

---

### 7. Security & Performance
* **7.1 Authentication:** JWT in Authorization Header, issued post OTP/login verification.
* **7.2 Authorization:** Role-based — Registered Customer (Cart/Checkout/Track own orders), System Administrator (manage fallback gold rates, product catalog — admin console out of scope for this frontend).
* **7.3 Performance:**
    * **Backend:** Spring Data JPA Pagination (`Pageable`) for product search and order history; caching of live gold rate reads (e.g., Redis/Caffeine) refreshed every 5 minutes.
    * **Frontend:** Lazy loading for `DataTable`/`DataView`, code-split routes, React Query caching for product and pricing data.
* **7.4 Input Validation:**
    * **Backend:** `@Valid` on DTOs — Pincode (6-digit numeric), PAN (regex `[A-Z]{5}[0-9]{4}[A-Z]{1}`, mandatory if `total_amount` > ₹2,00,000), Quantity (1–5).
    * **Frontend:** `react-hook-form` validation for mandatory fields mirroring backend rules, with server-side validation as source of truth.
* **7.5 Data Protection:** TLS 1.3 for all traffic; AES-256 encryption at rest for PII and PAN data; no raw card data stored — payment processing delegated to PCI-DSS Level 1 compliant gateway.

---

### 8. Implementation Roadmap (For Copilot)

1. **Step 1: Data Layer:** Generate PostgreSQL entities and Repositories based on **Section 4** (`customers`, `addresses`, `products`, `gold_rates`, `carts`, `cart_items`, `orders`, `order_items`, `payments`, `shipments`, `serviceable_pincodes`).
2. **Step 2: Pricing & Cart Capability (The Core):** Generate `PricingService` (karatage rate lookup + formula calculation), `CartService`/`CartController` to handle `POST /cart/items` with 10-minute price-lock enforcement (FR-03).
3. **Step 3: Checkout & Order Write Capability:** Generate `OrderService`/`OrderController` to handle `POST /orders` (PAN validation, pincode serviceability check) and `POST /orders/{id}/payment-callback`.
4. **Step 4: Read Capability:** Generate `GET` endpoints for product search/detail, gold rate feed, order history, and order tracking.
5. **Step 5: Frontend UI:** Generate `ProductCatalog`, `ProductDetail` (price breakdown), `CartDrawer` (price-lock timer), `CheckoutForm` (within `Dialog`), `OrderHistory` (`DataTable`), and `OrderTracking` (`Steps`). Integrate with Axios/React Query to ensure UI refreshes after `POST /cart/items` and `POST /orders`.

---
