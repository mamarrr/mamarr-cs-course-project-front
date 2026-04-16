# Frontend UI Directive

## 1. Purpose
This document defines how a frontend implementation should mimic the current MVC UI behavior and structure for the requested pages.

Target outcome:
- Same information architecture and workspace nesting as MVC.
- Same page anatomy patterns cards, tables, forms, alerts, empty states, sidebars.
- Same key user flows add, edit, delete, and route transitions.

## 2. Global visual and interaction language

### 2.1 Core look and feel
Use a management workspace shell with:
- Top header with workspace context and logout action.
- Left sidebar navigation with active section highlighting.
- Main content area with page title and card-based content.

Visual style baseline:
- Neutral background with white cards and blue primary accents.
- Rounded cards and controls.
- Compact but readable spacing.
- Badge statuses for active or inactive and counts.

### 2.2 Common components
Use these repeated UI patterns consistently across all requested pages:
- Alerts: success and error banners at top of page or card.
- Validation summary above form.
- Field-level validation under each input.
- Empty-state cards for tables or lists with no data.
- Primary button for submit and ghost or outline for secondary actions.
- Dangerous actions grouped into danger zone card for profile pages.

### 2.3 Responsive behavior
- Desktop: two-column content card grids where used.
- Tablet and mobile: collapse to single-column cards.
- Sidebar should stack above content on narrow screens.

### 2.4 Localization readiness
All static UI text must be resource-driven and localizable English and Estonian.
Do not hardcode user-facing labels or validation messages.

## 3. Route and workspace map

### 3.1 Entry and onboarding routes
- Login: `/Onboarding/Login`
- Register: `/Onboarding/Register`
- Create management company: `/Onboarding/NewManagementCompany`

### 3.2 Management workspace routes
- Company customers page: `/m/{companySlug}/customers`
- Company residents page: `/m/{companySlug}/residents`

### 3.3 Resident workspace routes
- Resident details page: `/m/{companySlug}/r/{residentIdCode}/profile`
- Resident units page: `/m/{companySlug}/r/{residentIdCode}/units`

### 3.4 Customer workspace routes
- Customer properties page: `/m/{companySlug}/c/{customerSlug}/properties`
- Customer details page: `/m/{companySlug}/c/{customerSlug}/profile`

### 3.5 Property workspace routes
- Property units page: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/units`
- Property profile page: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/profile`

### 3.6 Unit workspace routes
- Unit profile page: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/u/{unitSlug}/profile`
- Unit tenants page: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/u/{unitSlug}/tenants`

## 4. Workspace nesting and navigation hierarchy

Use the same conceptual nesting and jump links:

```mermaid
flowchart TD
    Onboarding[Onboarding entry pages] --> Mgmt[Management workspace]
    Mgmt --> Customers[Customers page]
    Mgmt --> Residents[Residents page]
    Customers --> CustomerWS[Customer workspace]
    CustomerWS --> Properties[Customer properties]
    Properties --> PropertyWS[Property workspace]
    PropertyWS --> Units[Property units]
    Units --> UnitWS[Unit workspace]
    UnitWS --> Tenants[Unit tenants]
    Residents --> ResidentWS[Resident workspace]
    ResidentWS --> ResidentProfile[Resident details]
    ResidentWS --> ResidentUnits[Resident units]
```

Navigation expectations:
- Clicking a customer in management customers opens customer workspace dashboard context.
- Clicking a resident in management residents opens resident workspace dashboard context.
- Clicking a property in customer properties opens property workspace dashboard context.
- Clicking a unit in property units opens unit workspace dashboard context.

## 5. Page directives

## 5.1 Login page
Route: `/Onboarding/Login`

Structure:
- Centered card in a simple onboarding layout.
- Title and optional success alert for post-registration message.
- Form fields email, password, remember me.
- Primary submit button and secondary link to register.

Behavior:
- Disable submit button on submit and switch label to please wait.
- Show validation summary and field-level errors.

## 5.2 Register page
Route: `/Onboarding/Register`

Structure:
- Centered card in onboarding layout.
- Form fields email, password, first name, last name.
- Primary submit and secondary link to login.

Behavior:
- Disable submit button on submit and switch label to please wait.
- Validation summary and per-field errors.

## 5.3 Create Management Company page
Route: `/Onboarding/NewManagementCompany`

Structure:
- Centered wider onboarding card.
- Intro title and helper text.
- Form fields name, registry code, vat number, email, phone, address.
- Primary create and continue button, secondary cancel.

Behavior:
- Standard validation summary and field errors.

## 5.4 Company Customers page list and add
Route: `/m/{companySlug}/customers`

Layout:
- Management workspace shell header plus sidebar.
- Main content as two-column grid:
  - Full-width intro and stats card.
  - Add customer form card.
  - Current customers table card.

Key content:
- Add form fields name, registry code, billing email, phone, billing address.
- Table columns name, registry code, billing email, billing address, phone.
- Name cell is link to customer workspace dashboard route.

Behavior:
- Success and error alerts from server.
- Validation summary and field errors.
- Empty state card when no customers.

## 5.5 Company Residents page list add and routing
Route: `/m/{companySlug}/residents`

Layout:
- Same management shell and card grid pattern as customers.

Key content:
- Add form fields first name, last name, id code, preferred language.
- Table columns name, id code, preferred language, status badge.
- Name and id code link to resident workspace dashboard route.

Behavior:
- Success alert on add.
- Validation summary and field errors.
- Empty state when no residents.

## 5.6 Resident details page
Route: `/m/{companySlug}/r/{residentIdCode}/profile`

Layout:
- Resident workspace shell with sidebar and page title.
- Two-column content cards:
  - Intro summary card full width.
  - Edit card.
  - Danger zone delete card.

Key content:
- Edit fields first name, last name, id code, preferred language, is active.
- Delete requires confirmation input matching resident id code.

Behavior:
- Success alert after update.
- Validation summary and field errors.
- Delete action routes back to management residents list on success.

## 5.7 Resident units page add edit delete lease
Route: `/m/{companySlug}/r/{residentIdCode}/units`

Layout:
- Resident shell.
- Two major cards:
  - Add lease workflow card.
  - Current leases list card.

Add lease workflow:
- Step 1 property search input and button.
- Step 2 property result list selectable rows.
- Step 3 selected property preview box.
- Step 4 add lease form fields unit, lease role, start date, end date, active flag, notes.

Current leases list:
- Card list per lease with property, unit, role, dates, status badge, notes.
- Edit button expands inline edit form for selected lease.
- Delete button for each lease.

Behavior:
- Supports add, edit, delete with success and error alerts.
- Validation summary plus field errors for add and edit forms.
- Empty state when no leases.

## 5.8 Customer properties page create list and routing
Route: `/m/{companySlug}/c/{customerSlug}/properties`

Layout:
- Customer workspace shell.
- Full-width cards:
  - Properties table card.
  - Add property form card.

Key content:
- Table columns name link, address line, city, postal code, property type, status badge.
- Name links to property workspace dashboard route.
- Add form fields name, property type select, address line, postal code, city, notes, active flag.

Behavior:
- Success alert after add.
- Validation summary and field errors.
- Empty state text when no properties.

## 5.9 Customer details page
Route: `/m/{companySlug}/c/{customerSlug}/profile`

Layout:
- Customer shell.
- Same profile pattern as resident and property:
  - Intro card full width.
  - Edit card.
  - Danger zone card.

Key content:
- Edit fields name, registry code, billing email, billing address, phone, is active.
- Delete confirmation input must match customer name.

Behavior:
- Success alert after update.
- Validation and error display.

## 5.10 Property units page add list and routing
Route: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/units`

Layout:
- Property workspace shell.
- Full-width list card and add unit form card.

Key content:
- Table columns unit number link, floor, size.
- Unit number links to unit workspace route.
- Add form fields unit number, floor, size, notes.

Behavior:
- Success alert after add.
- Validation summary and field errors.
- Empty state when no units.

## 5.11 Property profile page
Route: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/profile`

Layout:
- Property shell.
- Intro plus edit plus danger zone cards.

Key content:
- Edit fields name, address line, city, postal code, notes, is active.
- Delete confirmation input must match property name.

Behavior:
- Success alert after update.
- Validation summary and field errors.

## 5.12 Unit profile page
Route: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/u/{unitSlug}/profile`

Layout:
- Unit workspace shell includes breadcrumb and sidebar.
- Intro plus edit plus danger zone cards.

Key content:
- Edit fields unit number, floor, size, notes, is active.
- Delete confirmation input must match unit number.

Behavior:
- Success alert after update.
- Validation summary and field errors.

## 5.13 Unit tenants page add edit delete lease
Route: `/m/{companySlug}/c/{customerSlug}/p/{propertySlug}/u/{unitSlug}/tenants`

Layout:
- Unit shell with breadcrumb.
- Two major cards:
  - Add lease workflow card.
  - Current leases list card.

Add lease workflow:
- Step 1 resident search field and action.
- Step 2 resident result list selectable rows.
- Step 3 selected resident preview.
- Step 4 add lease form fields lease role, start date, end date, active flag, notes.

Current leases list:
- Per-lease cards with resident id code, resident full name, role, dates, status, notes.
- Inline edit expansion per selected lease.
- Delete action per lease.

Behavior:
- Add, edit, delete flows with success and error alert handling.
- Validation summary and per-field errors.
- Empty state when no tenants.

## 6. Shared UX rules for all requested pages
- Keep anti-forgery and secure form post behavior in the equivalent frontend integration.
- Use route params exactly as defined by workspace slugs and id code.
- Preserve navigation continuity return to same workspace context after create or update.
- Keep disabled or non-implemented nav items visually present when they exist in current shell.
- Use consistent semantic statuses active, inactive and placeholder no value.

## 7. Handoff checklist for frontend agent
- Implement all listed routes and page shells.
- Match page card composition intro, form, list, danger zone where applicable.
- Wire link transitions to nested workspace routes exactly.
- Implement inline lease editing on resident units and unit tenants pages.
- Implement empty states, alert states, and validation display patterns.
- Confirm responsive behavior desktop to mobile with sidebar collapse.
- Confirm localization-ready text handling for all static labels and messages.
