# Functional Requirements Document (FRD)

## 1. Introduction

### 1.1 Purpose of Documentation
This Functional Requirements Document (FRD) defines the end-to-end operational, business, and field-level functional specifications for the E-Commerce Jewellery & Gold Purchasing Platform (Module: Customer E-Commerce Experience). It serves as the single source of truth for technical architects, software developers, QA engineers, and business stakeholders involved in building and validating the web application.

### 1.2 Problem Statement
Traditional brick-and-mortar jewellery buying limits customer reach and lacks real-time price transparency. Buying gold online presents unique challenges: fluctuating market prices based on metal purity (e.g., 22K, 24K), complex price calculations (Gold Weight × Live Rate + Making Charges + Taxes), secure payment gateway integrations, and high-value insured delivery tracking. The platform solves these issues by offering a real-time, transparent, and secure online shopping environment.

### 1.3 High Level User Stories
- **US-01**: As a Customer, I want to view live gold/silver prices per gram so that I know the accurate valuation before buying.
- **US-02**: As a Customer, I want to browse and filter jewellery items by metal type, purity, weight, and occasion so that I can quickly find products.
- **US-03**: As a Customer, I want a dynamic price breakdown on the product page so that I can understand metal costs versus making charges and taxes.
- **US-04**: As a Customer, I want to add items to a cart with a price-lock timer so that my price does not fluctuate while completing the checkout.
- **US-05**: As a Customer, I want to securely pay via multiple payment methods (Card, UPI, Net Banking) and receive instant confirmation.
- **US-06**: As a Customer, I want to track my shipment step-by-step from dispatch to insured delivery via unique tracking tokens.

### 1.4 Objectives of the Solution
- Deliver a responsive web application for seamless jewellery browsing and checkout.
- Provide an automated live gold rate engine with manual fallback configuration.
- Calculate dynamic product pricing based on weight, wastage percentage, making charges, and applicable taxes (GST).
- Secure cart contents with price protection during checkout windows.
- Integrate reliable payment gateways and logistics tracking APIs.

### 1.5 Out of Scope
- Physical store Point of Sale (POS) synchronization (Phase 2).
- Gold metal exchange / old gold trade-in schemes.
- Digital Gold Investment Vault / SIP schemes.
- Mobile Native Applications (iOS/Android - covered in web view for Phase 1).

### 1.6 Risks and Assumptions
- **Assumption**: The application will connect to a reliable 3rd-party Gold Rate API for real-time market feeds.
- **Assumption**: Courier partners provide webhooks for real-time shipment status updates.
- **Risk**: Extreme gold price volatility during checkout could lead to revenue loss if cart price locking exceeds reasonable timeframes (mitigated via 10-minute price lock timer).
- **Risk**: High-value cart abandonments due to payment gateway timeouts or mandatory KYC limits.

## 2. System / Solution Overview

### 2.3 Dependencies and Change Impacts

#### 2.3.1 External Dependencies
- **Third-Party Gold Rate API**: Feeds live gold (24K, 22K, 18K) and silver prices.
- **Payment Gateway API** (e.g., Razorpay/Stripe): Handles credit/debit cards, UPI, net banking, and EMI options.
- **Logistics & Courier API** (e.g., BlueDart/Shiprocket): Generates shipping labels, waybills, and real-time tracking milestones.
- **SMS/Email Gateway** (e.g., Twilio/SendGrid): Triggers OTPs, order updates, and tracking links.

#### 2.3.2 Internal Dependencies
- **Product Catalog Service**: Stores metadata (weight, karatage, making charge structure, stone weight).
- **Inventory Engine**: Manages single-piece inventory reservations upon cart lock/checkout.
- **Pricing Engine**: Recalculates product final prices dynamically based on live market feed + making charges + GST.

#### 2.3.3 External Change Impacts
- **Downtime of Live Gold API**: Triggers fallback to Admin-configured static gold rate.
- **Payment Gateway Outages**: System must gracefully fall back to alternative payment options or display user alerts.

#### 2.3.4 Internal Change Impacts
- **Price Structure Modification**: Changes in GST rate or base making charges require dynamic recalculation across all active customer carts.

## 3. Functional Specifications

### 3.1 Module: Customer E-Commerce Experience

#### 3.1.1 Use Case Specifications

**Use Case 1: Product Browsing & Live Gold Price Viewing**

| Use Case Attribute | Description |
|---|---|
| Goal | Allow customers to view live gold rates and browse jewellery products with real-time dynamic pricing. |
| Actors (Write Access) | System Administrator (updates pricing rules/fallback rates). |
| Actors (Read Access) | Guest User, Registered Customer. |
| Pre-Conditions | Gold price feed API is active or configured manually by Admin. |
| Steps | 1. Customer accesses the homepage/catalog.<br>2. System displays current live gold prices per gram for 24K, 22K, and 18K.<br>3. Customer filters products by category, metal type, purity, and price range.<br>4. System calculates and displays final price per item based on formula: (Net Metal Weight × Live Karat Rate) + Making Charge + GST.<br>5. Customer selects a product to view detailed specifications. |
| Post-Conditions | Product detail page loaded with accurate breakdown. |
| Summary | Provides users complete price transparency prior to adding items to cart. |

**Use Case 2: Cart Management & Price Lock Checkout**

| Use Case Attribute | Description |
|---|---|
| Goal | Lock gold pricing for 10 minutes and allow customer to complete checkout. |
| Actors (Write Access) | Registered Customer. |
| Actors (Read Access) | Customer, System Service. |
| Pre-Conditions | Product is in stock; customer is logged in. |
| Steps | 1. Customer clicks "Add to Cart" or "Proceed to Buy".<br>2. System reserves item inventory and triggers a 10-minute price-lock timer.<br>3. Customer enters delivery address and chooses shipping options.<br>4. System validates delivery pincode serviceability.<br>5. If timer expires before payment initiation, system prompts user to refresh cart with updated live prices. |
| Post-Conditions | Order moves to payment pending state with locked pricing. |
| Summary | Protects both business and customer from rapid intra-checkout gold rate fluctuations. |

**Use Case 3: Payment Processing & Delivery Tracking**

| Use Case Attribute | Description |
|---|---|
| Goal | Execute secure payment and allow order tracking. |
| Actors (Write Access) | Registered Customer, Payment Gateway, Courier Webhook. |
| Actors (Read Access) | Customer, Admin. |
| Pre-Conditions | Order is in "Checkout - Price Locked" state. |
| Steps | 1. Customer selects payment method and submits details.<br>2. Payment Gateway validates transaction and returns Success/Failure response.<br>3. On Success: System generates Order ID, tax invoice, sends SMS/Email, and updates inventory.<br>4. System dispatches shipping order to logistics API.<br>5. Customer views live tracking status (Ordered → Packed → Shipped → Out for Delivery → Delivered) under "My Orders". |
| Post-Conditions | Order status updated to "Paid" and tracked through fulfillment. |
| Summary | Completes monetary transaction and provides end-to-end shipping visibility. |

### 3.2 Detailed Functional Requirements

#### 3.2.2 Core Functional Requirements
- **FR-01**: System shall fetch live gold market rates every 5 minutes and update display tickers.
- **FR-02**: System shall calculate product final price dynamically: Product Price = [(Gross Weight − Stone Weight) × Metal Rate] + Making Charge + Stone Charge + 3% GST.
- **FR-03**: System shall enforce a 10-minute price-lock timer on cart items during checkout.
- **FR-04**: System shall require mandatory PAN Card details for purchases exceeding INR 200,000 (as per statutory regulations).
- **FR-05**: System shall restrict checkout if pincode is marked non-serviceable by logistics partners.
- **FR-06**: System shall allow registered customers to view a real-time order tracking timeline under "My Orders".

#### 3.2.3 Field Level Specifications

##### 3.2.3.1 Form Elements

| Field Label | Field Type | Mandatory | Field Length | Data Type | Value Set | Default Value | Data Source |
|---|---|---|---|---|---|---|---|
| Pincode | Text Box | Yes | 6 chars | Numeric | 0-9 | Empty | User Input |
| Karatage Filter | Dropdown | No | N/A | String | 18K, 22K, 24K | All | System Master |
| PAN Number | Text Box | Conditional | 10 chars | Alphanumeric | Regex `[A-Z]{5}[0-9]{4}[A-Z]{1}` | Empty | User Input |
| Payment Mode | Radio Button | Yes | N/A | String | Card, UPI, NetBanking, EMI | UPI | System Master |
| Quantity | Dropdown | Yes | 2 digits | Integer | 1 to 5 | 1 | User Input |

##### 3.2.3.2 Business Rules and Dependencies

| Field Label | Validation / Business Rule | Error Message | Data Dependencies | Additional Info / Notes |
|---|---|---|---|---|
| PAN Number | Mandatory if total order value > ₹2,00,000. Must match statutory regex. | "PAN Card is mandatory for orders above ₹2,00,000. Please enter a valid PAN." | Total Order Amount | Anti-money laundering compliance. |
| Price Lock Timer | Cart price active for 600 seconds. Recalculate on expiry. | "Prices updated due to market fluctuations. Please review your cart." | Live Gold Feed API | Prevents arbitrage during volatile swings. |
| Pincode | Must exist in active logistics provider serviceable list. | "Delivery unavailable for this pincode. Please try another location." | Logistics API | Validated before final payment step. |

##### 3.2.3.3 Buttons, Links, and Icons

| Button / Link / Icon Name | Tooltip | Visible | Enable / Disable Condition | Navigate To | Validations | Dependencies |
|---|---|---|---|---|---|---|
| Add to Cart | Add product to cart | Always | Enabled if Stock > 0 | Cart Drawer / Page | Check Stock | Inventory DB |
| Proceed to Pay | Lock price & pay | In Cart Page | Enabled if Pincode Valid & Cart Count > 0 | Payment Gateway | PAN Rule check | Cart & Address |
| Track Order | View live shipment status | Order Details Page | Enabled after Order Status = "Dispatched" | Tracking Modal | Valid Waybill ID | Logistics Gateway |

##### 3.2.3.4 Inputs and Outputs

| Input | Output | Dependency | Dependency Criteria | Remarks |
|---|---|---|---|---|
| Product SKU + Karatage | Calculated Base Price | Live Gold Feed Rate | Feed must be refreshed within 15 mins | System calculates weight × current karat rate. |
| Customer Pincode | Serviceability Status + Delivery ETA | Logistics Provider Matrix | Valid 6-digit Pincode | Returns estimated delivery days. |
| Payment Gateway Payload | Order Receipt & Invoice PDF | Gateway Status Code | Status = 200 SUCCESS | Auto-generates GST invoice. |

### 3.3 Non-Functional Requirements

#### 3.3.1 Performance
- **Response Time**: Product Catalog and Price calculation APIs must respond within < 800ms.
- **Concurrency**: System must support up to 10,000 concurrent sessions during promotional events without performance degradation.
- **Feed Synchronization**: Live gold prices must sync within 2 seconds of feed arrival.

#### 3.3.2 Security
- **Data Encryption**: TLS 1.3 for all web traffic; AES-256 encryption for stored user PII and PAN data.
- **PCI-DSS Compliance**: Payment processing handled exclusively via PCI-DSS Level 1 compliant payment gateways; no raw card data stored on local servers.
- **Fraud Detection**: High-value transactions trigger automated risk flags for multi-factor authentication.

#### 3.3.3 Accessibility
- **WCAG 2.1 AA Compliance**: Color contrast ratios for gold/metallic UI elements must meet accessibility standards.
- Screen reader compatible tags for image-heavy jewellery galleries.

#### 3.3.4 Scalability
- Microservice-based architecture with auto-scaling instances for Cart and Checkout services to handle peak festive surge traffic (e.g., Dhanteras/Diwali).

### 3.4 Possible Edge Cases and Solutions

| Edge Case | Frequency of Occurrence | Solution Possible (Yes/No) | Solution if Applicable | Workaround if Solution Not Possible |
|---|---|---|---|---|
| Gold Rate API outage during active checkout | Low | Yes | System automatically falls back to last cached valid price or Admin-configured emergency rate. | N/A |
| Timer expires while customer is on 3D-Secure payment page | Medium | Yes | Payment is captured. If gold rate changed significantly, system honors the locked price at initiation time. | N/A |
| Item goes out of stock while in user cart (before price lock) | Medium | Yes | Real-time WebSocket notifies user with "Item Sold Out" alert and disables checkout. | N/A |
| Delivery courier misplaces high-value package in transit | Very Low | Yes | Logistics API flags "Transit Exception". System alerts operations team and triggers transit insurance claim process automatically. | Manual escalation to courier account manager. |

## 4. Appendix / Glossary

### 4.1 Definitions
- **Karatage**: Measure of gold purity (24K = 99.9%, 22K = 91.6%, 18K = 75.0%).
- **Making Charges**: Processing and design fee added to the raw metal cost (can be fixed or percentage-based).
- **Price Lock**: Temporary freeze on product pricing during checkout.

### 4.2 Acronyms
- **FRD**: Functional Requirements Document
- **GST**: Goods and Services Tax
- **PAN**: Permanent Account Number (Tax Identification)
- **KYC**: Know Your Customer
- **SKU**: Stock Keeping Unit

### 4.3 Abbreviations
- **N/A**: Not Applicable
- **ETA**: Estimated Time of Arrival
- **PII**: Personally Identifiable Information

### 4.4 References
- BIS Hallmark Guidelines for Gold Jewellery.
- Tax Regulations for High-Value Retail Purchases.

### 4.5 Related Documents
- System Architecture Blueprint - Jewellery E-Commerce.
- Logistics Gateway API Technical Specification.

## 5. Open Questions

| # | Open Question / Ambiguity | Impacted Area | Stakeholder to Resolve | Proposed Resolution / Options |
|---|---|---|---|---|
| 1 | Should the price lock timer extend if payment gateway takes longer than 10 mins due to bank OTP delay? | Cart / Checkout | Product Manager / Finance | Option A: Honor original price if payment was initiated within 10 mins. Option B: Cancel transaction and refund. (Recommended: Option A) |
| 2 | Do we allow Partial Payments / COD for high-value jewellery orders? | Payments | Finance / Operations | COD generally capped at ₹10,000 for security. High-value orders require online prepaid methods. |
| 3 | How should insurance charges for transit be displayed on the cart? | Pricing Engine | Business / Compliance | Include in free shipping or list as explicit line-item "Insured Express Transit"? |
| 4 | What identity verification method is used at registration/login (email OTP, mobile OTP, or both)? | Customer Onboarding | Product Manager / Security | To be confirmed with stakeholders. |
| 5 | Are returns/exchanges/refunds for delivered jewellery in scope for this module? | Post-Order | Business / Operations | To be confirmed with stakeholders. |

## Self-Review & Solution Summary

### 1. Coverage Assessment
- **Completeness**: All functional aspects requested (Live Prices, Product Catalog, Dynamic Price Calculation, Cart Locking, Checkout, Payments, Delivery Tracking) are fully detailed.
- **Structure Alignment**: Adheres strictly to the requested standard FRD layout, omitting sections designated for manual creation (BPM, Activity Flow, Wireframes, Role Matrix).

### 2. Business Logic Integrity
Dynamic gold pricing, metal karatage rules, making charges, 10-minute price-lock windows, and high-value purchase statutory validations (PAN card mandatory limits) have been integrated into field-level specifications and business rules.

### 3. Edge Case Mitigation
Addressed critical high-value e-commerce risks such as API outages, transit loss, price fluctuations during active payment processing, and stock race conditions. Additional open questions have been raised for identity verification and returns/refunds, which were not explicitly covered in the source requirements.
