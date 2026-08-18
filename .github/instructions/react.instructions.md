# React + TypeScript Best Practices & Architecture Guide

---

## 1. Project Structure
1. Use **feature-based folders** for modularity:
   ```
   src/
   ├─ components/
   ├─ pages/
   ├─ hooks/
   ├─ services/
   ├─ context/
   ├─ utils/
   ├─ types/
   ├─ assets/
   └─ environments/
   └─ tsconfig.json

   ```
2. Maintain consistent naming conventions (PascalCase for components, camelCase for files/variables).
3. Configure environment variables in `.env`, `.env.development`, `.env.production`.
4. Centralize Axios API instance with base URL and interceptors.
5. Keep reusable components in `components/ui/`.
6. Separate **   vs presentational components**.
7. Place global styles and Tailwind config under `styles/`.
8. Use `pages/` for route-level components.

## 2. Component Development
1. Use **functional components** with `React.FC<Props>`.
2. Pass data using `props` and callbacks for parent-child communication.
3. Optimize with `React.memo`, `useCallback`, `useMemo`.
4. Separate business logic into custom hooks.
5. Keep JSX clean; avoid inline complex logic.
6. Use **TypeScript interfaces** for props and state.
7. Use `ErrorBoundary` for catching component errors.
8. Maintain small, reusable components; split large ones.

## 3. Service Layer & API Communication
1. Centralize API calls with Axios instance:
   ```ts
   import axios from 'axios';
   const api = axios.create({ baseURL: process.env.REACT_APP_API_URL });
   export default api;
   ```
2. Implement Axios interceptors for auth tokens and logging.
3. Handle API errors using try/catch or `axios.interceptors.response`.
4. Keep API functions in `services/` folder.
5. Use TypeScript interfaces for response typing.
6. Implement retries for failed calls.
7. Use cancellation tokens to abort unnecessary requests.
8. Do not call APIs directly from components; use services or hooks.

## 4. State Management
1. Use `useState` or `useReducer` for local state.
2. Use **Redux Toolkit** or **Context API** for global state.
3. Separate store logic into `slices/` or `reducers/`, `actions/`, and `selectors/`.
4. Use typed actions and state interfaces.
5. Avoid storing UI-only state in global store.
6. Reset global state on logout or session expiration.
7. Use `useSelector` and `useDispatch` in typed manner.
8. Optimize re-renders by selecting only required state slices.

## 5. Routing & Navigation
1. Use `react-router-dom v6` for routing.
2. Lazy-load pages using `React.lazy` and `Suspense`:
   ```ts
   const Dashboard = React.lazy(() => import('./pages/Dashboard'));
   ```
3. Implement protected routes via wrapper component or HOC.
4. Use route parameters and query params safely.
5. Maintain route constants in a separate file.
6. Handle 404 pages with a catch-all route.
7. Use `Navigate` component for redirects.
8. Group feature routes together for maintainability.

## 6. Forms Handling
1. Prefer **React Hook Form** for complex forms.
2. Use controlled components with `useState` if forms are simple.
3. Integrate **Yup** for validation:
   ```ts
   const schema = yup.object({ username: yup.string().required() });
   ```
4. Display validation errors clearly.
5. Reset form state after submission.
6. Use `Controller` for custom input components.
7. Handle submit with `handleSubmit(onSubmit)`.
8. Optimize performance using `useForm` defaultValues and `shouldUnregister`.

## 7. Error Handling
1. Use **ErrorBoundary** components for UI-level errors.
2. Catch API errors in services and show user-friendly messages.
3. Centralize logging with Sentry or custom logger.
4. Avoid exposing raw error objects to users.
5. Handle 401/403 globally in Axios interceptors.
6. Retry failed requests when appropriate.
7. Wrap async operations in try/catch.
8. Document error handling conventions for developers.

## 8. Performance Optimization
1. Memoize components with `React.memo`.
2. Use `useCallback` for event handlers and `useMemo` for expensive calculations.
3. Avoid anonymous functions in render.
4. Virtualize large lists with `react-window` or `react-virtualized`.
5. Lazy-load non-critical components.
6. Debounce user input for expensive operations.
7. Reduce unnecessary re-renders by splitting state.
8. Bundle analysis with `webpack-bundle-analyzer`.

## 9. Reusable UI Components
1. Keep reusable components in `components/ui/`.
2. Wrap PrimeReact components with Tailwind styling.
3. Separate UI from business logic.
4. Use `props` for configuration.
5. Expose events with callbacks.
6. Document prop types and expected behavior.
7. Build storybook for component showcase.
8. Ensure responsive design across breakpoints.

## 10. Security Best Practices
1. Sanitize inputs to prevent XSS.
2. Handle tokens securely (HTTP-only cookies or secure storage).
3. Avoid dangerous `innerHTML` usage.
4. Validate input on client and server.
5. Enforce HTTPS.
6. Keep dependencies updated.
7. Protect routes with authentication checks.
8. Prevent CSRF attacks by proper backend configuration.

## 11. Testing Best Practices
1. Unit testing with Jest and React Testing Library.
2. E2E testing with Cypress.
3. Mock API calls with MSW (Mock Service Worker).
4. Test Redux slices and selectors.
5. Use snapshots for UI regression testing.
6. Test route protection components.
7. Ensure at least 80% coverage.
8. Automate tests in CI/CD pipelines.

## 12. Linting & Code Quality
1. Use ESLint + Prettier for consistent formatting.
2. Enable TypeScript strict mode.
3. Enforce hooks rules (e.g., exhaustive deps).
4. Use consistent naming conventions.
5. Avoid `any`; type all props and state.
6. Run lint in CI/CD.
7. Comment complex logic.
8. Use pre-commit hooks for lint checks.

## 13. Build & Deployment
1. Production build with `vite build` or `react-scripts build`.
2. Environment configs via `.env` files.
3. CI/CD deployment with GitHub Actions, Netlify, Vercel, or AWS.
4. Monitor bundle size and warnings.
5. Use code splitting for large components.
6. Test staging builds before production.
7. Clean up old builds.
8. Cache static assets efficiently.

## 14. Event Handling & Lifecycle Management
1. Properly clean up in `useEffect` return function.
2. Use `useRef` for persistent values without re-renders.
3. Avoid memory leaks from subscriptions or timers.
4. Cancel async operations on unmount.
5. Use custom hooks for reusable logic.
6. Debounce or throttle events where necessary.
7. Document event handling conventions.
8. Optimize component mount/unmount behavior.

## 15. Theming & UI Consistency
1. Use TailwindCSS for utility-based styling.
2. Integrate PrimeReact with Tailwind for consistent look.
3. Define color, spacing, and typography tokens.
4. Use CSS variables for theme switching.
5. Create a global theme file.
6. Document design tokens for developers.
7. Ensure responsive layouts.
8. Minimize inline styling; centralize overrides.

---

By following these best practices, your **React + TypeScript application** will be **maintainable, scalable, secure, and high-performing**, following enterprise-grade standards. 🚀

