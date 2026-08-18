# Frontend Technical Design Document

**Project Name:** E-Commerce Jewellery & Gold Purchasing Platform — Customer Web Application
**Version:** 1.0
**Reference Documents:** [FRD.md](./FRD.md) (Functional Requirements Document), Wireframes (to be supplied by Design)
**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, PrimeReact / MUI (Component Library), React Router v6, React Query, React Hook Form

---

## 1. Introduction

This Frontend Technical Design Document (TDD) defines the architecture, design principles, coding standards, and operational guidelines for the customer-facing web application of the E-Commerce Jewellery & Gold Purchasing Platform. It translates the functional requirements defined in the FRD into an actionable, implementable frontend engineering blueprint covering product browsing, live gold price display, cart and price-lock checkout, secure payments, and order/delivery tracking.

### 1.1 Mandate for Adherence
This document is binding for all frontend engineers, technical leads, and QA engineers contributing to the platform. All new features, refactors, and bug fixes must conform to the architecture, folder structure, state management approach, and coding standards defined herein. Any implementation that cannot conform to this document must go through the Process for Changes and Exceptions (Section 1.3) before being merged.

### 1.2 Long-Term Maintainability
- The frontend shall be built using a **feature-based, modular architecture** to ensure that new modules (e.g., Wishlist, Loyalty Points) can be added without restructuring existing code.
- All business logic pertaining to pricing (karatage rate × weight + making charges + GST) shall be isolated in a single, unit-tested `pricing` utility/service layer to avoid duplication and drift.
- Component libraries, design tokens, and API contracts shall be versioned so that breaking changes are explicit and traceable via changelogs.
- Dependencies shall be kept up to date via scheduled dependency audits (Section 4.4) to avoid long-term technical debt and security exposure.
- All code shall be documented with self-explanatory naming and minimal, purposeful comments to ensure maintainability beyond the original contributors' tenure.

### 1.3 Process for Changes and Exceptions
- Any deviation from this TDD (e.g., introducing a new state management library, bypassing the design system) must be raised as a **Design Change Request (DCR)** and reviewed by the Frontend Architect and Technical Lead before implementation.
- Approved exceptions must be documented in an **Architecture Decision Record (ADR)** stored under `/docs/adr/` with rationale, alternatives considered, and impact analysis.
- Emergency/hotfix exceptions (e.g., production incident) may bypass prior approval but must be retroactively documented in an ADR within 48 hours and reviewed in the next architecture sync.

### 1.4 Document Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Frontend Architect | | | |
| Technical Lead | | | |
| Development Manager | | | |

---

## 2. Application Overview

The application is a responsive customer-facing web platform enabling users to browse gold/jewellery products, view live/configured gold prices, add products to a cart with price-lock protection, complete secure checkout and payment, and track order deliveries end-to-end. It consumes REST APIs exposed by the backend Order/Catalog/Pricing services described in the FRD.

### 2.1 Feature List
- **Home / Landing Page** — Live gold rate ticker (24K/22K/18K), banners, featured collections.
- **Product Catalog / Listing Page** — Filters (metal type, purity, weight, occasion, price range), sorting, pagination.
- **Product Detail Page** — Dynamic price breakdown (metal cost, making charges, stone charges, GST), image gallery, "Add to Cart".
- **Cart Page** — Cart drawer/page with price-lock timer (10 minutes), quantity management, delivery pincode check.
- **Checkout Page** — Delivery address form, PAN capture (conditional for orders > ₹2,00,000), payment mode selection.
- **Payment Confirmation Page** — Order summary, invoice download, success/failure states.
- **My Orders / Order History Page** — List of past and active orders with status tags.
- **Order Tracking Page** — Step-by-step shipment timeline (Ordered → Packed → Shipped → Out for Delivery → Delivered).
- **Login / Registration / OTP Verification** — Customer authentication flows.
- **Account/Profile Page** — Address book, saved details.

---

## 3. Application Architecture Pattern

- **Pattern:** Component-Based Architecture with Feature-Sliced Organization, following a unidirectional data flow: `API → Service Layer (Axios/React Query) → State (Context/Query Cache) → Components (Presentational + Container)`.
- **Layering:**
  - **Presentation Layer:** Reusable, stateless UI components (buttons, cards, price tags).
  - **Container/Page Layer:** Route-level components composing feature components, handling data fetching and local state.
  - **Service Layer:** Axios-based API clients per domain (`productService`, `cartService`, `orderService`, `pricingService`).
  - **State Layer:** React Query for server state (product catalog, prices, orders); React Context + `useReducer` for client-only state (cart contents, price-lock timer).
- Rendering strategy: Client-Side Rendering (CSR) via Vite SPA build, with potential future migration path to SSR (Next.js) for SEO on product pages — noted as an architectural extension point, not in current scope.

### 3.1 Project Structure

```
src/
  app/                 # App shell: routes, providers, layout
  components/          # Shared, reusable UI components (Button, PriceTag, Timer)
  features/
    catalog/           # Product listing, filters, product card
    product-detail/     # PDP, price breakdown widget
    cart/                # Cart drawer/page, price-lock timer logic
    checkout/            # Address form, PAN validation, payment mode
    orders/              # My Orders, Order Tracking
    auth/                # Login, Register, OTP
    pricing/             # Live gold rate ticker, pricing calculation utils
  services/             # Axios API clients (productService, cartService, orderService)
  hooks/                 # Shared custom hooks (useDebounce, usePriceLockTimer)
  context/               # React Context providers (CartContext, AuthContext)
  utils/                  # Formatters (currency, weight), validators (PAN regex, pincode)
  assets/                 # Images, icons, fonts
  styles/                 # Tailwind config, global styles, design tokens
  types/                   # Shared TypeScript interfaces/DTOs
```

### 3.2 Feature-Based Slicing
Each folder under `features/` is self-contained and includes its own `components/`, `hooks/`, `api/`, and `types/` where needed. Features do not import internals from other features directly; shared logic is promoted to `components/`, `hooks/`, or `utils/`. This ensures each feature (Catalog, Cart, Checkout, Orders) can be developed, tested, and deployed independently with minimal cross-feature coupling.

### 3.3 State Management Approach
- **Server State:** React Query (`@tanstack/react-query`) for all API-derived data (products, live gold rates, order history) with caching, background refetch (e.g., gold rate polling every 5 minutes per FR-01), and stale-time configuration.
- **Client State:** React Context API + `useReducer` for the Cart (items, price-lock timer, totals) and Auth (logged-in user, JWT token) — chosen for simplicity given the scoped, non-deeply-nested state needs of this application.
- **Form State:** React Hook Form for all form-heavy screens (Checkout, Registration) to minimize re-renders and centralize validation.
- **Local UI State:** Component-local `useState` for ephemeral UI concerns (modal open/close, active tab).

### 3.4 Routing Strategy
- **Library:** React Router v6 with a centralized route configuration in `app/routes.tsx`.
- **Route Structure:**
  - `/` — Home
  - `/products` — Catalog/Listing (query params for filters)
  - `/products/:productId` — Product Detail
  - `/cart` — Cart Page
  - `/checkout` — Checkout Page (protected route)
  - `/orders` — My Orders (protected route)
  - `/orders/:orderId/track` — Order Tracking (protected route)
  - `/login`, `/register`, `/verify-otp` — Auth flows
- **Route Guards:** A `ProtectedRoute` wrapper component checks authentication state (via `AuthContext`) and redirects unauthenticated users to `/login`, preserving the intended destination for post-login redirect.
- **Code Splitting:** Route-level lazy loading via `React.lazy()` and `Suspense` to reduce initial bundle size.

---

## 4. UI/UX Design Principles

- Consistency, clarity, and trust-building visuals appropriate for high-value jewellery purchases (premium typography, generous whitespace, high-quality imagery).
- Mobile-first responsive design; all critical flows (browse → cart → checkout) must be fully usable on mobile viewports.
- Real-time feedback for price changes, price-lock timer countdown, and pincode serviceability checks.
- Clear error states and inline validation messages aligned to the Business Rules defined in the FRD (Section 3.2.3.2).

### 4.1 Design System / Component Library
- **Primary Component Library:** PrimeReact (DataTable, Dialog, Dropdown, Calendar) for data-dense screens (Order History), supplemented by custom Tailwind CSS-styled components for marketing/browsing surfaces (Home, PDP).
- **Design Tokens:** Centralized Tailwind config (`tailwind.config.js`) defining color palette (gold/metallic tones), spacing scale, and typography to ensure visual consistency.
- **Icon Set:** PrimeIcons (`pi pi-*`) for functional icons (search, cart, tracking).

---

## 5. API Integration Approach

- **HTTP Client:** Axios, with a single configured instance (`services/apiClient.ts`) setting base URL (`/api/v1`), request/response interceptors for JWT attachment and centralized error handling.
- **Data Fetching:** React Query hooks (`useProducts`, `useLiveGoldRate`, `useCart`, `useOrderTracking`) wrap Axios calls, providing caching, retries, and loading/error states to components.
- **Contract Alignment:** All request/response shapes are typed via shared TypeScript interfaces under `types/`, mirroring backend DTOs (e.g., `ProductDTO`, `CartDTO`, `OrderDTO`) to catch integration mismatches at compile time.
- **Polling:** Live gold rate endpoint polled every 5 minutes (per FR-01) using React Query's `refetchInterval`.
- **Error Handling:** Standardized API error envelope parsed by a shared `handleApiError` utility, surfaced to users via toast notifications or inline field errors per the Business Rules table in the FRD.

---

## 6. Coding Standards

- **Language:** TypeScript in strict mode (`strict: true`) across the codebase; no implicit `any`.
- **Naming Conventions:** `camelCase` for variables and functions, `PascalCase` for components and types/interfaces, `UPPER_SNAKE_CASE` for constants.
- **Component Structure:** Functional components with Hooks only; no class components.
- **File Naming:** `ComponentName.tsx` for components, `useHookName.ts` for hooks, `serviceName.ts` for API services.
- **Linting/Formatting:** ESLint (Airbnb/React config) + Prettier enforced via pre-commit hooks (Husky + lint-staged).
- **Imports:** Absolute imports via path aliases (`@features/*`, `@components/*`) configured in `tsconfig.json` and `vite.config.ts`.
- **Comments:** Reserved for explaining non-obvious business rules (e.g., pricing formula, price-lock expiry logic), not restating code behavior.

---

## 7. Development and Operational Guidelines

### 7.1 Environment Setup
- **Prerequisites:** Node.js LTS, npm/yarn/pnpm, Vite dev server.
- **Configuration:** Environment variables managed via `.env.development`, `.env.staging`, `.env.production` (API base URLs, feature flags), consumed via `import.meta.env`.
- **Local Run:** `npm install && npm run dev` starts the Vite dev server with hot module replacement.

### 7.2 Branching Strategy
- **Model:** Git Flow variant — `main` (production), `develop` (integration), `feature/*`, `bugfix/*`, `hotfix/*` branches.
- Feature branches are created from `develop` and merged back via Pull Request after review and passing CI checks.
- `hotfix/*` branches are created from `main` for urgent production fixes and merged into both `main` and `develop`.

### 7.3 Code Review & Pull Request Policy
- Minimum of one approving review from a peer and one from the Technical Lead for feature branches touching shared modules (pricing, cart, checkout).
- PRs must include: description of change, linked FRD/user story reference, screenshots for UI changes, and passing automated test/lint/build checks.
- No direct commits to `main` or `develop`; all changes flow through PRs.

### 7.4 Testing (Unit, Integration, E2E)
- **Unit Testing:** Jest + React Testing Library for component logic and utility functions (e.g., pricing calculation, PAN regex validation), target ≥ 80% coverage on business-critical modules (pricing, cart).
- **Integration Testing:** React Testing Library with mocked API layer (MSW — Mock Service Worker) to validate feature flows (e.g., add to cart → price lock → checkout).
- **End-to-End Testing:** Cypress/Playwright covering critical user journeys: browse → PDP → add to cart → checkout → payment confirmation → order tracking.
- All test suites run automatically in CI on every PR; merges are blocked on test failures.

### 7.5 CI/CD & Build Process
- **CI Pipeline:** On PR — install dependencies, run lint, run unit/integration tests, run production build (`vite build`) to catch build-time errors.
- **CD Pipeline:** On merge to `develop` — auto-deploy to Staging environment; on merge/tag to `main` — deploy to Production via manual approval gate.
- **Build Artifacts:** Versioned static build output, deployed to a CDN-backed static hosting/edge platform for optimal load performance.

### 7.6 Error Handling and Logging
- Global `ErrorBoundary` component wraps the application to catch rendering errors and display a fallback UI.
- API errors are normalized centrally and logged to a frontend monitoring/observability tool (e.g., Sentry) with contextual metadata (route, user action) while excluding PII/PAN data.
- User-facing error messages follow the exact copy defined in the FRD's Business Rules and Dependencies table (Section 3.2.3.2) to ensure consistency with functional specifications.

### 7.7 Internationalization (i18n)
- Text strings are externalized using an i18n library (e.g., `react-i18next`) from day one, even if only English (`en-IN`) is supported at launch, to enable future locale additions without refactor.
- Currency (₹) and weight units (grams) are formatted using locale-aware formatting utilities.

### 7.8 Accessibility
- Target **WCAG 2.1 AA** compliance (per FRD Section 3.3.3): sufficient color contrast for gold/metallic UI elements, keyboard navigability across all interactive elements, semantic HTML and ARIA labels for screen readers on image-heavy jewellery galleries.
- Automated accessibility checks (axe-core) integrated into CI; manual screen-reader testing performed for critical flows (Cart, Checkout).

---

## 8. Security Considerations

### 8.1 Authentication
- JWT-based stateless authentication issued by the backend upon login/OTP verification; token stored in memory (not `localStorage`) with refresh-token rotation via secure, `httpOnly` cookies to mitigate XSS token theft.

### 8.2 Authorization
- Route-level guards (`ProtectedRoute`) restrict access to Checkout, Orders, and Account pages to authenticated customers only. No elevated/admin roles exist in the customer-facing application; any admin-only functionality (e.g., fallback gold rate configuration) is out of scope for this frontend.

### 8.3 Input Validation
- All form inputs (Pincode, PAN Number, Quantity, Payment Mode) are validated client-side using React Hook Form + schema validation (Zod/Yup), mirroring the Business Rules in the FRD (Section 3.2.3.2), with server-side validation as the authoritative source of truth.
- All user input is sanitized before rendering to prevent XSS; no use of `dangerouslySetInnerHTML` without sanitization (e.g., DOMPurify) for any CMS-driven content.

### 8.4 Dependency Management
- Dependencies are pinned via lockfile (`package-lock.json`/`pnpm-lock.yaml`) and scanned automatically via `npm audit` / Dependabot on a scheduled basis.
- Third-party packages are vetted for maintenance status and license compatibility before adoption.

### 8.5 Security Testing and Compliance
- Static Application Security Testing (SAST) integrated into CI (e.g., ESLint security plugin, Snyk).
- PCI-DSS scope: no card data is captured or stored client-side; payment collection is delegated entirely to the PCI-DSS Level 1 compliant Payment Gateway's hosted UI/SDK (per FRD Section 3.3.2).
- All traffic served over TLS 1.3; Content Security Policy (CSP) headers configured to restrict script/style origins.

---

## 9. Appendices

### 9.1 Component Library Documentation
- Internal Storybook instance documenting shared components (`Button`, `PriceTag`, `PriceLockTimer`, `ProductCard`, `OrderStatusStepper`) with usage examples and prop tables.

### 9.2 API Integration Examples
```typescript
// services/productService.ts
export const getLiveGoldRate = () =>
  apiClient.get<GoldRateDTO>('/pricing/gold-rate');

// features/cart/hooks/useCart.ts
export const useAddToCart = () =>
  useMutation((payload: AddToCartRequest) =>
    apiClient.post<CartDTO>('/cart/items', payload)
  );
```

### 9.3 Performance Benchmarking
- Target Largest Contentful Paint (LCP) < 2.5s, Time to Interactive (TTI) < 3.5s on mid-tier mobile devices.
- Product Catalog and Price calculation API responses must render within 800ms of receipt (aligned with FRD Section 3.3.1).
- Lighthouse CI integrated into the pipeline with performance budget thresholds enforced on PRs touching Home, Catalog, and PDP routes.

### 9.4 Security Audit Checklist
- [ ] No sensitive data (PAN, tokens) persisted in `localStorage`/`sessionStorage`.
- [ ] All forms validate and sanitize input client-side and rely on server-side validation as source of truth.
- [ ] Dependency vulnerability scan clean (no High/Critical unresolved).
- [ ] CSP, HSTS, and security headers verified in deployed environment.
- [ ] Payment flow fully delegated to PCI-DSS compliant gateway UI/SDK with no raw card data touching the frontend codebase.
- [ ] Accessibility audit (axe-core) passes with zero critical violations on core flows.
