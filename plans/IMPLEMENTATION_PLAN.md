# AptCRM Frontend SPA - Full Implementation Plan

## 1. Objective and scope

Build a standalone Vue SPA that consumes only the API contract in `plans/swagger.json`, following all rules in `AGENTS.md`.

Primary outcomes:

- Implement authentication and onboarding flows with JWT + refresh token
- Implement hierarchical workspace navigation and pages for supported API routes only
- Implement both lease workflows: UnitTenants and ResidentUnits
- Deliver robust typed API clients, Pinia state, route guards, validation, loading error UX
- Keep dependencies restricted to Vue 3, TypeScript, Vite, Vue Router, Pinia, ESLint, Prettier

Non-goals:

- Any endpoint not listed in the agent rules
- MVC Razor constructs or server-rendered assumptions
- Additional libraries unless explicitly approved
- Test implementation in this phase

---

## 2. Baseline and constraints from current repository

Observed scaffold indicates a fresh Vite Vue + TS setup with minimal starter files and no implemented domain modules yet.

Current notable files:

- `src/main.ts`
- `src/App.vue`
- `src/router/index.ts`
- `src/stores/counter.ts`
- `eslint.config.ts`
- `.prettierrc.json`
- `plans/swagger.json`
- `AGENTS.md`

Implication: implementation should start by replacing starter wiring and introducing clear bounded-context modules.

---

## 3. Implementation principles

1. API-first: every screen and action maps directly to an existing endpoint.
2. URL-context-first: company customer property unit resident identifiers remain in route state.
3. No dead links: nav items rendered only when API-backed.
4. Typed boundaries: DTOs and API client contracts typed by endpoint domain.
5. Centralized HTTP concerns: auth header, 401 refresh retry queue, and normalized API errors.
6. Predictable state: auth context in global stores, feature data in bounded stores or composables.
7. UX reliability: field errors, page errors, loading disables, success failure notifications.

---

## 4. Target frontend architecture

### 4.1 Directory structure

Planned structure:

```text
src/
  app/
    AppShell.vue
    providers/
  router/
    index.ts
    guards.ts
    routeNames.ts
  layouts/
    AuthLayout.vue
    WorkspaceLayout.vue
  pages/
    auth/
      LoginPage.vue
      RegisterPage.vue
    onboarding/
      ContextSelectionPage.vue
      CreateManagementCompanyPage.vue
    management/
      CustomersListPage.vue
      ResidentsListPage.vue
    customer/
      CustomerDashboardPage.vue
      CustomerProfilePage.vue
      CustomerPropertiesPage.vue
    property/
      PropertyDashboardPage.vue
      PropertyProfilePage.vue
      PropertyUnitsPage.vue
    unit/
      UnitDashboardPage.vue
      UnitProfilePage.vue
      UnitTenantsPage.vue
    resident/
      ResidentDashboardPage.vue
      ResidentProfilePage.vue
      ResidentUnitsPage.vue
  components/
    nav/
      LeftWorkspaceNav.vue
      Breadcrumbs.vue
    feedback/
      PageAlert.vue
      ToastHost.vue
      FieldError.vue
    forms/
      ConfirmTextInput.vue
      SubmitButton.vue
  stores/
    auth.store.ts
    context.store.ts
    customers.store.ts
    customerProperties.store.ts
    propertyUnits.store.ts
    unitTenants.store.ts
    residents.store.ts
    residentUnits.store.ts
  api/
    http/
      axiosInstance.ts
      authInterceptor.ts
      refreshCoordinator.ts
    identity/
      identityClient.ts
      identity.types.ts
    onboarding/
      onboardingClient.ts
      onboarding.types.ts
    management/
      customersClient.ts
      residentsClient.ts
      management.types.ts
    customer/
      customerClient.ts
      customer.types.ts
    property/
      propertyClient.ts
      property.types.ts
    unit/
      unitClient.ts
      unit.types.ts
    resident/
      residentClient.ts
      resident.types.ts
    common/
      apiError.ts
      result.ts
  utils/
    validation.ts
    routeContext.ts
    notifications.ts
```

### 4.2 Layout model

- `AuthLayout`: login register only
- `WorkspaceLayout`: authenticated routes with
  - context header selected company + current chain
  - left navigation context-aware links
  - breadcrumb trail from route params

---

## 5. Route map and deliverables

### 5.1 Auth and onboarding routes

1. `/auth/login`
   - form submit to `POST /api/v1/identity/Account/Login`
   - persist `jwt` + `refreshToken`
   - route by onboarding-context availability
2. `/auth/register`
   - submit `POST /api/v1/identity/Account/Register`
   - same post-auth routing logic
3. `/onboarding/contexts`
   - fetch `GET /api/v1/onboarding/contexts`
   - choose active management context
4. `/onboarding/create-management-company`
   - submit `POST /api/v1/onboarding/management-companies`
   - refetch contexts then route to company workspace

### 5.2 Management workspace routes

1. `/co/:companySlug/customers`
   - list create customers via `/api/v1/co/{companySlug}/cu`
2. `/co/:companySlug/residents`
   - list create residents via `/api/v1/co/{companySlug}/re`

Note: management profile route is intentionally excluded due to missing API support.

### 5.3 Customer workspace routes

1. `/co/:companySlug/customers/:customerSlug/dashboard`
   - `GET .../dashboard`
2. `/co/:companySlug/customers/:customerSlug/profile`
   - GET PUT DELETE profile
3. `/co/:companySlug/customers/:customerSlug/properties`
   - list create properties

### 5.4 Property workspace routes

1. `/co/:companySlug/customers/:customerSlug/properties/:propertySlug/dashboard`
2. `/co/:companySlug/customers/:customerSlug/properties/:propertySlug/profile`
3. `/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units`

All map directly to property dashboard profile unit endpoints.

### 5.5 Unit workspace routes

1. `/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units/:unitSlug/dashboard`
2. `/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units/:unitSlug/profile`
3. `/co/:companySlug/customers/:customerSlug/properties/:propertySlug/units/:unitSlug/tenants`
   - tenants bootstrap
   - resident search
   - lease create update delete

### 5.6 Resident workspace routes

1. `/co/:companySlug/residents/:residentIdCode/dashboard`
2. `/co/:companySlug/residents/:residentIdCode/profile`
3. `/co/:companySlug/residents/:residentIdCode/units`
   - units bootstrap
   - property search
   - property units listing
   - lease create update delete

---

## 6. State architecture plan

### 6.1 `authStore`

State:

- `jwt`
- `refreshToken`
- `email`
- `roles`
- `isAuthenticated`
- `isRefreshing`

Actions:

- `login`
- `register`
- `applyAuthPayload`
- `refreshAccessToken`
- `logout`
- `clearAuth`

### 6.2 `contextStore`

State:

- onboarding contexts
- selected management context
- derived route context chain

Actions:

- `loadContexts`
- `selectContext`
- `syncFromRoute`
- `buildWorkspaceLinks`

### 6.3 Feature stores

- `customersStore`: list create customers
- `customerPropertiesStore`: list create properties
- `propertyUnitsStore`: list create units
- `unitTenantsStore`: bootstrap search leases CRUD
- `residentsStore`: list create residents
- `residentUnitsStore`: bootstrap search units leases CRUD

Each store should expose:

- `isLoading`
- `submitPending`
- `pageError`
- `fieldErrors`
- typed collection detail state

---

## 7. API client and HTTP layer design

### 7.1 HTTP foundation

Create single Axios instance with:

- base URL from environment
- request interceptor to attach `Authorization: Bearer <jwt>`
- response interceptor for 401 flow

### 7.2 Refresh coordination strategy

Implement single-flight refresh coordinator:

1. first 401 starts refresh call `POST /api/v1/identity/Account/RefreshTokenData`
2. concurrent 401 requests await same refresh promise
3. on refresh success, replay queued requests once
4. on refresh failure, clear auth and redirect to login

### 7.3 Logout behavior

- call `POST /api/v1/identity/Account/Logout` with refresh token
- always clear client auth state regardless of API result

### 7.4 API error normalization

Map `App.DTO.v1.RestApiErrorResponse` into unified UI shape:

- `status`
- `error`
- `errorCode`
- `errors` dictionary for fields
- `traceId`

UI mapping rules:

- field dictionary -> inline field errors
- top-level error -> page alert
- 401 403 -> dedicated unauthorized forbidden states where relevant

---

## 8. Page and workflow implementation phases

### Phase 0 - Foundation reset

- replace starter counter app shell
- establish folder structure
- introduce base layout components
- define route names constants and typed route param helpers

### Phase 1 - Auth and onboarding

- implement login register pages
- implement contexts selection and create management company page
- add auth guard and guest guard
- add initial post-auth route resolver

### Phase 2 - Workspace shell and navigation

- build context header + breadcrumbs
- build left nav generator by workspace type and API-backed policy
- verify no dead links appear

### Phase 3 - Management workspace

- customers page list create
- residents page list create
- success failure notifications and form validation

### Phase 4 - Customer workspace

- dashboard
- profile CRUD with destructive confirmation input
- properties list create

### Phase 5 - Property workspace

- dashboard
- profile CRUD with destructive confirmation input
- units list create

### Phase 6 - Unit workspace + UnitTenants lease workflow

- dashboard
- profile CRUD
- tenants bootstrap
- resident search
- lease create update delete

### Phase 7 - Resident workspace + ResidentUnits lease workflow

- dashboard
- profile CRUD
- units bootstrap
- property search
- property units listing
- lease create update delete

### Phase 8 - Cross-cutting polish

- unify loading skeletons spinners
- ensure all submit buttons disable during pending
- ensure success failure notifications on all mutations
- ensure route guards and redirect loops are stable

### Phase 9 - Quality gates

- lint and format alignment
- endpoint-by-endpoint manual validation against swagger
- route coverage check against required route list

---

## 9. Detailed endpoint-to-feature mapping checklist

### Identity

- `POST /api/v1/identity/Account/Register` -> register form submit
- `POST /api/v1/identity/Account/Login` -> login form submit
- `POST /api/v1/identity/Account/RefreshTokenData` -> interceptor refresh flow
- `POST /api/v1/identity/Account/Logout` -> logout action

### Onboarding

- `GET /api/v1/onboarding/contexts` -> contexts page + startup bootstrap
- `POST /api/v1/onboarding/management-companies` -> create company page

### Management > Customers

- `GET /api/v1/co/{companySlug}/cu` -> customers listing
- `POST /api/v1/co/{companySlug}/cu` -> customer create dialog form

### Customer

- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/dashboard`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/profile`
- `PUT /api/v1/co/{companySlug}/cu/{customerSlug}/profile`
- `DELETE /api/v1/co/{companySlug}/cu/{customerSlug}/profile`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr`
- `POST /api/v1/co/{companySlug}/cu/{customerSlug}/pr`

### Property

- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/dashboard`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/profile`
- `PUT /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/profile`
- `DELETE /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/profile`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un`
- `POST /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un`

### Unit + Tenants leases

- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/dashboard`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/profile`
- `PUT /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/profile`
- `DELETE /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/profile`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/tenants`
- `GET /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/resident-search`
- `POST /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/leases`
- `PUT /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/leases/{leaseId}`
- `DELETE /api/v1/co/{companySlug}/cu/{customerSlug}/pr/{propertySlug}/un/{unitSlug}/leases/{leaseId}`

### Management > Residents

- `GET /api/v1/co/{companySlug}/re`
- `POST /api/v1/co/{companySlug}/re`

### Resident + Units leases

- `GET /api/v1/co/{companySlug}/re/{residentIdCode}/dashboard`
- `GET /api/v1/co/{companySlug}/re/{residentIdCode}/profile`
- `PUT /api/v1/co/{companySlug}/re/{residentIdCode}/profile`
- `DELETE /api/v1/co/{companySlug}/re/{residentIdCode}/profile`
- `GET /api/v1/co/{companySlug}/re/{residentIdCode}/units`
- `GET /api/v1/co/{companySlug}/re/{residentIdCode}/property-search`
- `GET /api/v1/co/{companySlug}/re/{residentIdCode}/properties/{propertyId}/units`
- `POST /api/v1/co/{companySlug}/re/{residentIdCode}/leases`
- `PUT /api/v1/co/{companySlug}/re/{residentIdCode}/leases/{leaseId}`
- `DELETE /api/v1/co/{companySlug}/re/{residentIdCode}/leases/{leaseId}`

---

## 10. UX and validation plan

- Inline validation for each form field
- Summary alert block for non-field API errors
- Disable submit while mutation pending
- Show deterministic success failure notifications
- Confirmation-input enforcement for delete operations where backend requires explicit confirmation text value
- Empty-state cards for lists with clear next action CTA

---

## 11. Routing and access control rules

- public routes: login register
- authenticated routes: all onboarding workspace routes
- onboarding gate: authenticated users without management context redirected to create company flow
- context gate: workspace route requires valid `companySlug` in loaded contexts
- preserve hierarchical params when drilling down and navigating back

---

## 12. Linting, formatting, and quality gates

- Ensure code conforms to configured ESLint and Prettier settings
- Run lint before completion of implementation phase
- Validate route list against planned route matrix
- Validate each mutation has loading + error + success handling
- Validate forbidden nav items are absent not merely hidden behind broken routes

---

## 13. Handoff-ready execution checklist for Code mode

1. Replace starter scaffolding and create target folder module structure.
2. Implement core HTTP client, auth interceptor, refresh queue coordinator.
3. Implement `authStore` and `contextStore` with bootstrap rehydration logic.
4. Implement auth pages and onboarding pages with navigation flow.
5. Implement workspace layout, left nav generator, and breadcrumbs.
6. Implement management customers residents list-create flows.
7. Implement customer dashboard profile properties flows.
8. Implement property dashboard profile units flows.
9. Implement unit dashboard profile tenants lease flows.
10. Implement resident dashboard profile units lease flows.
11. Apply unified error handling and notification behavior across all pages.
12. Run lint format and resolve all issues.
13. Perform endpoint-by-endpoint manual verification against swagger contract.

---

## 14. Acceptance checklist

- SPA uses only approved stack dependencies.
- JWT + refresh + logout behavior implemented per contract.
- Onboarding contexts and management company creation implemented.
- Hierarchical routes implemented with required URL params preserved.
- Navigation includes only API-backed links.
- Both lease workflows fully implemented.
- Error handling conforms to `RestApiErrorResponse` mapping.
- Loading disabled submit success failure UX implemented across forms.
- Route guards enforce auth and onboarding constraints.
- ESLint and Prettier compliance achieved.
