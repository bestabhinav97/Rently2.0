# Changes made to Rently

Recorded on 4 October 2026, following the project review and repair work.

The existing React, React Router, Vite, Express, MongoDB/Mongoose, Stripe Connect
and plain CSS architecture was kept. Existing working-tree changes were preserved.
The project was continued from its current state.

## 1. Tenant move-out and retained history

- Changed move-out from deleting the tenancy to archiving it with a `moved-out`
  status and a move-out date.
- The tenant dashboard and payment history now show **You have been moved out**.
- The tenant account remains usable. Past payments and completed-payment receipts
  remain accessible.
- The room becomes vacant and can receive a new tenant. Former tenants no longer
  count toward active occupancy or active outstanding bills.
- Ended tenancies cannot start new payments or receive active rent reminders.
- Deleting an occupied room or property also archives its tenants and preserves
  their financial records.
- Stored residence descriptions so historical payments and receipts still identify
  the original property and room after deletion.
- Returning tenants can use their existing account to claim a new invitation,
  while retaining history from earlier tenancies.
- Added a repeatable startup migration for legacy tenant status and the constraint
  allowing one active tenancy per account alongside archived tenancies.
- The dashboard refreshes tenancy status when the tenant returns to the tab and
  periodically while visible. Updated deletion and move-out confirmations to explain
  that history is retained.

Main files: `backend/utils/archiveTenant.js`,
`backend/utils/migrateTenantStatus.js`, tenancy/room/property/payment models and
controllers, and `frontend/src/components/DashBoardTenantPortal/MovedOutNotice.jsx`.

## 2. Authentication, API calls and navigation

- Added a shared frontend API client with a configurable backend URL and consistent
  handling of failed requests and network errors.
- Fixed session restoration after refresh and API response handling in authentication.
- Aligned protected routes and navigation with landlord and tenant roles, including
  protected settings and server-side ownership checks.
- Fixed a logout race between clearing authentication state and navigating away.
- Aligned registration and password-change validation, including bcrypt's password
  byte limit, and improved profile validation and error messages.
- Added basic authentication request rate limiting and consistent backend error handling.
- Corrected case-sensitive imports for compatibility with Linux deployment.

Main files: `frontend/src/api/`, `frontend/src/context/AuthContext/`,
`frontend/src/App.jsx`, authentication/user controllers and backend middleware.

## 3. Properties, rooms and tenants

- Completed room deletion and connected tenant creation/move-out to room occupancy
  and parent UI state.
- Fixed household member changes and selected-tenant navigation into rent management.
- Improved room field editing, rent amount validation and duplicate-submit protection.
- Improved tenant forms, international names, phone validation and invitation handling.
- Added loading, retry and empty states to property management and kept the selected
  property dialog stable while filtering the list.
- Improved property photo upload/delete feedback, preview cleanup and gallery updates.
- Added image content validation, upload ownership checks, atomic gallery limits and
  an optional configurable upload directory.

Main files: property/tenant controllers, upload middleware, property and room pages,
and components in `frontend/src/components/RoomManager/` and `editHouseModal/`.

## 4. Rent management and reminders

- Completed manual and partial payment editing with payment dates, notes and validation.
- Manual payments now appear in the payment ledger and can have receipts.
- Added rent schedule extension and verified month-end dates and repeated generation.
- Fixed selected-tenant state, busy states and error handling in rent management.
- Prevented manual edits from overwriting completed online payments or conflicting
  with an open checkout.
- Email and SMS reminders open editable drafts in the user's messaging application.
  Their labels and responses accurately describe this behavior.
- Kept amounts consistently in INR; removed a currency selector that only relabeled
  amounts without converting them.

Main files: `backend/controller/rentController.js`, rent scheduling utilities,
`frontend/src/pages/RentManager/RentManager.jsx` and currency/settings context code.

## 5. Stripe checkout, history and receipts

- Completed Stripe Connect onboarding status refresh, account dashboard access and
  disconnect handling.
- Checkout charges the remaining balance after any manually recorded payment.
- Added payment success/cancellation pages that reconcile checkout status.
- Added pending-checkout status refresh and cancellation controls in payment history.
- Added signed webhook handling and idempotent payment fulfillment to prevent
  duplicate recording of repeated completion events.
- Distinguished succeeded, pending, failed and cancelled payment attempts.
- Fixed payment history response handling, totals and completed-payment receipt access.
- Protected receipt downloads with tenant/landlord ownership checks.
- Blocked move-out, deletion and Stripe disconnect while relevant checkouts remain open.
- Removed unused frontend Stripe initialization and a hardcoded publishable key.

Main files: payment controller/routes/model, payment fulfillment utility,
`frontend/src/pages/TenantPortalPages/CheckoutResult.jsx` and history components.

## 6. UI and interaction fixes

- Fixed conditional modal hooks, nested dialog focus handling, Escape behavior,
  focus trapping and background scroll locking.
- Improved mobile navigation, forms, cards, dialogs, history and settings layouts.
- Added consistent loading, empty, saving, disabled, retry and error states across
  the repaired flows.
- Repaired the onboarding tour across pages, including skipping and completing it.
- Removed placeholder footer links and used the shared role-aware navigation.
- Added an application error boundary and corrected stylesheet ordering.

Main files: shared modal/layout/navigation components, onboarding tour,
`frontend/src/main.jsx` and `frontend/src/responsive.css`.

## 7. Dependencies, setup and automated checks

- Removed unused runtime dependencies and updated vulnerable dependencies and lockfiles.
- Added frontend/backend environment examples and expanded setup and hosting documentation.
- Added isolated API integration tests using a temporary MongoDB replica set and uploads.
- Added Playwright browser journeys with a local Stripe adapter.
- Added a GitHub Actions workflow for API tests, lint, build and browser tests.
- Improved startup/test initialization cleanup so failures close database resources.

Main files: package manifests/lockfiles, `backend/test/`, `frontend/e2e/`,
`frontend/playwright.config.js`, `.github/workflows/ci.yml`, environment examples,
`README.MD` and `PROJECT_REVIEW.md`.

## 8. Latest requested changes: property layout and room documents

- Replaced the property tile grid with a professional portfolio list. Each row shows
  a photo/icon, name, address, property type, room count, occupancy and management actions.
- Kept search, filtering, sorting, property editing, rent management and deletion working.
  Added responsive layouts for desktop, tablet and mobile.
- Room information loads when opening a property's management dialog, rather than
  making a separate room request for every property in the list.
- Added a **Room documents** section in room management, with upload, preview, download
  and remove actions, file metadata, loading/error/retry states and upload limits.
- Supports PDF, JPG, PNG and WEBP: 10 MB per file, 3 files per upload, 20 per room.
- Added a local PDF.js renderer with page navigation, zoom, loading/error states and
  accessible page text. Fonts and decoders ship with the app; previews do not depend
  on a browser PDF plugin or a third-party CDN. The renderer loads only when needed.
- Stored documents in private storage with ownership checks for listing, uploading,
  viewing, downloading and deleting. They are unavailable through public image URLs
  and are not exposed to tenant accounts.
- Documents remain attached to the room after move-out. Room/property deletion removes
  document files after the database transaction succeeds; confirmations explain this.
- Added atomic capacity checks and cleanup for failed uploads, preview URL cleanup and
  guards against updating document UI after navigating away.
- Added API/browser coverage for document persistence, access restrictions, validation,
  concurrent capacity limits, previews/downloads, removal and deletion cleanup.

Main files: `frontend/src/components/home/HouseCard.jsx`, `HouseList.jsx` and their CSS;
`frontend/src/pages/Properties/`; `frontend/src/components/RoomManager/RoomDocuments.jsx`;
`frontend/src/api/roomDocumentApi.js`; `PdfPreview.jsx`; `frontend/scripts/copy-pdf-assets.js`;
`backend/controller/roomDocumentController.js`;
`backend/utils/roomDocuments.js`; room model, house routes/controllers and test suites.

## Login/signup redesign and password recovery

- Replaced oversized auth artwork and mismatched form spacing with a shared, responsive
  layout, original property illustration, consistent navigation, clearer labels and
  password visibility controls. Fixed global sidebar styles overlapping the auth header.
- Added inline validation, autofill hints, progress/error states and an immediate signup
  confirmation on the login screen. Tenant invitation signup remains supported.
- Added **Forgot password?**, email recovery, reset-link validation and a password reset
  screen with confirmation, invalid/expired-link recovery and network failure feedback.
- Added SMTP delivery using Nodemailer, trusted-origin links, 30-minute expiry, hashed
  secrets, atomic single-use consumption and reset request throttling. Reset secrets are
  excluded from public account responses, server logs and HTTP link URLs.
- Password resets revoke existing sessions. Settings password changes revoke other
  sessions and renew the current cookie; account email changes clear pending links.
  Legacy sessions remain valid until their account's password changes.
- Removed obsolete auth artwork/CSS and centralized backend password rules.
- Added API recovery coverage and a browser journey through signup, mail capture, reset,
  rejected old-password login, successful new-password login, replay rejection and logout
  of an existing session. Captured desktop/mobile auth screenshots for visual review.
- Email settings are documented in `backend/.env.example` and `README.MD`. Delivery tests
  use a local adapter; real SMTP delivery needs configured provider credentials.

References: [Nodemailer SMTP documentation](https://nodemailer.com/smtp) and
[OWASP password recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).

## Property modal, room management and shared colour theme

- Established the login/signup purple palette as the app-wide brand theme in
  `frontend/src/theme.css`. Shared buttons, navigation, focus states, backgrounds,
  cards, property identities, settings and rent screens now use matching colour tokens.
- Reused the same Rently brand mark in public pages and the landlord/tenant sidebar.
- Redesigned **Properties -> Manage** with a property overview, live occupancy totals,
  a photo panel, editable details and a compact room list. Mobile layouts stack these
  sections, with the dialog title and close action remaining available while scrolling.
- Property edits now have labelled inputs, save/cancel actions, progress protection,
  inline errors and Escape-to-cancel. Cancelling an edit leaves the saved value intact.
  Invalid changes to the house/apartment type remain blocked by the existing API rules.
- Overhauled the room management page with property navigation, a room overview,
  monthly rent/tenant/household summaries and coordinated details, tenancy, household
  and document panels. Existing invitations, photos, documents, rent tracking,
  move-out and deletion behavior remains supported.
- Improved room editing with clear labels, multiline notes, save/cancel and validation.
  Separately presented room deletion with its effects on documents and rent history.
- Logout now uses the same responsive layout as login/signup, with honest progress,
  confirmation, error/retry states and a return-to-login action. A failed logout keeps
  the account session available until the user retries successfully.
- Modal focus restoration avoids unnecessary page scrolling; keyboard focus trapping,
  nested dialogs and Escape behavior remain covered by browser flows.
- Added a fifth browser journey covering property edit persistence/cancellation,
  rejected type changes, mobile room navigation, rent/note edits, household changes,
  return to the property modal and logout outage/retry. It also verifies that primary
  actions use the same colour as login. Desktop/mobile screenshots were inspected.

## Maintenance requests and landlord rent history

- Added **Maintenance** to tenant and landlord navigation, matching the shared purple
  theme. Active tenants can report issues with a category, priority, description and
  up to three private photos. Client/server validation, submission limits, progress,
  cancellation, error/retry and empty states are included.
- Landlords can filter requests, review photos, exchange messages, mark work as
  Open/In progress/Resolved and reopen it. Each request has a recorded activity log.
  Concurrent status changes are checked against the current version rather than
  silently overwriting another update. A refresh action loads the latest discussion.
- Added **Maintenance** to room management, opening the selected room's request list,
  plus a tenant dashboard shortcut. Sidebar navigation adapts to the extra links on
  mobile. Request dialogs keep their heading/close control visible while scrolling.
- Preserved requests, photos, residence details and messages after move-out and
  property/room deletion. Former tenants can still view their requests; submitting
  or commenting requires an active tenancy. Replacement tenants cannot view earlier
  occupants' requests. Landlords retain access to their own historical requests.
- Added **Rent History** at `/rent-history` for landlords. It uses the existing ledger
  and invoice endpoint with property/status/method/date/search filters, pagination,
  completed/pending counts and collected totals separated by currency. Only completed
  payments count as collected; manual records show the current amount recorded per bill.
- Added PDF receipt downloads with progress/error feedback and retained historical
  property/room/tenant descriptions after deletion. The existing tenant history and
  unpaginated history API remain compatible.
- Added integration coverage for the full repair workflow, ownership, private uploads,
  validation, limits, replacement tenants, concurrent edits, archived history and
  landlord ledger filters/currencies/pagination/receipts. Added a browser journey for
  reporting with photos, repair updates and discussion across both accounts, successful
  rent payment, landlord receipts, mobile layouts, network recovery and move-out history.
- Documented the APIs and optional private `MAINTENANCE_UPLOAD_DIR` in `README.MD` and
  `backend/.env.example`; photo storage is excluded from source control.

## Verification results

These results include maintenance and landlord payment history verification.

| Check | Result |
| --- | --- |
| Backend API integration journeys | 10 passed |
| Complete Chromium browser journeys | 6 passed |
| Frontend ESLint | Passed |
| Frontend production build | Passed |
| Backend and frontend dependency audits | 0 reported vulnerabilities |
| Desktop/mobile maintenance, landlord history, settings and moved-out dashboard | Screenshots inspected |

The journeys cover registration/login, session refresh, property/photo/room/tenant
management, household changes, manual/online payments, checkout cancellation and
completion, history, PDF downloads, move-out notices in an already-open dashboard,
retained receipts after deletion, returning tenancies, access controls, onboarding,
mobile layouts, password reset/email capture/session revocation, rendered PDF pages/navigation/zoom, and recovery after simulated
network or upload errors.

To repeat the checks:

```text
backend:  npm test
frontend: npm run lint
frontend: npm run build
frontend: npm run test:e2e:install
frontend: npm run test:e2e
```

## Deployment work still required

The test suites use an isolated database and local Stripe and email adapters. They do not
use the configured application database or make real Stripe payments. Production
hosting and the remote CI workflow were not run during this session.

Deployment still needs real SMTP sender configuration/delivery verification, real Stripe Connect/webhook configuration and verification,
HTTPS and correct cookie/origin routing, a MongoDB replica set with backups,
a stable JWT secret and durable upload storage. Multiple API instances need a shared
rate limiter. Back up the database before deploying schema changes. Records deleted
by older versions can only be recovered from backups.

For the broader review and setup instructions, see `PROJECT_REVIEW.md` and `README.MD`.

PDF renderer reference: [Mozilla PDF.js documentation](https://mozilla.github.io/pdf.js/examples/).
