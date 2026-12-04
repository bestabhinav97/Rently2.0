# Rently project review and repair report

## Architecture and user journey
The existing React 18 / React Router / Vite frontend and Express 5 / Mongoose backend
are preserved. JWT cookie authentication connects landlord and invited tenant accounts.
Properties contain rooms; each room has one active tenancy. Rent scheduling feeds the
landlord dashboard and rent manager, manual payments and Stripe Connect Checkout feed
the payment ledger, and PDFKit generates receipts.

Reviewed application entry points, routes, controllers, models, middleware, frontend
pages, components, contexts, API modules, styling, configuration, dependencies and
project documentation before implementing the repair plan. Existing working-tree
changes were preserved. Binary assets, the archived frontend zip, dependencies and
generated build output are retained rather than rewritten.

## Completed repairs
- Unified API contracts and configurable URLs; restored sessions on refresh and enforced
  landlord/tenant navigation and API ownership boundaries. Fixed protected settings,
  logout races, password validation, error handling and recovery states.
- Completed property/room/tenant management, household membership, occupancy refresh,
  selected-tenant rent navigation, partial/manual payments and schedule extension.
- Validated uploaded image content, ownership, gallery limits and atomic photo updates.
  Added upload error states, cleanup and configurable persistent upload storage.
- Completed Connect onboarding status, remaining-balance checkout, cancellation and
  return-page reconciliation, signed webhooks and idempotent fulfillment. Retained
  manual and online payment history, attempt statuses and protected PDF receipts.
- Implemented move-out as tenancy archival. Former tenants see **You have been moved
  out**, retain their account and receipts, and can accept a new invitation. Occupied
  room/property deletion also archives tenancies and keeps financial records. Residence
  snapshots preserve historical descriptions after deletion. Ended tenancies are excluded
  from active occupancy, outstanding bill counts and new payment/reminder actions.
- Added a repeatable startup migration for legacy tenant status and the active-tenancy
  uniqueness constraint, without deleting account or tenancy documents.
- Repaired modal hooks and nested dialog focus, loading/retry/empty states, onboarding
  tour, responsive sidebar/forms/history/settings and placeholder footer links. Reminder
  controls open editable email/SMS drafts and accurately describe their behavior.
- Removed unused runtime packages and hardcoded payment initialization. Updated vulnerable
  dependencies and added setup examples, documented hosting requirements and CI checks.

## Latest requested additions
The property grid is now a responsive portfolio list with property details, room counts,
occupancy and management actions. Existing filtering, sorting and management flows are
preserved. Room management now includes private PDF/image uploads, previews, downloads
and removal. Limits are 10 MB per file, 3 files per upload and 20 per room. Documents
survive tenant move-out and are removed on room/property deletion after the transaction
commits. A local PDF.js renderer provides real PDF page previews, navigation and zoom.
Ownership checks, file content validation, atomic limits and failed-upload cleanup
are covered by API and browser journeys. See CHANGES_MADE.md for the detailed change list.

Auth pages now share a consistent responsive layout and include email-based password
recovery. Reset links expire after 30 minutes, work once and invalidate previous sessions.
SMTP delivery configuration is documented in README.MD; live provider delivery has not
been exercised. API/browser tests capture email locally and verify password changes,
link expiry/replay, session revocation and tenant role preservation.

The shared purple theme now extends across the app. The property-management dialog,
room management page and logout screen have been redesigned around that theme. A fifth
browser journey covers the revised edit/navigation/logout flows and confirms matching
primary action colours, with desktop/mobile screenshots reviewed.

Maintenance now connects active tenant reports to landlord repair management, including
private photos, categories/priorities, status changes, messages and activity history.
Requests and photos remain available after move-out and property/room deletion, while
former tenants have read-only access and replacement occupants cannot access old reports.
Room management links to its filtered requests. Landlords also have a paginated rent
history page using the existing payment ledger and receipt API, with filters, collected
totals per currency and archived property details. The sixth browser journey covers the
repair workflow across both accounts, landlord receipts, mobile layouts and retained
history after deletion. See CHANGES_MADE.md for details.

## Verification
- Backend: **10 API integration journeys passed**, using an isolated MongoDB replica set
  and temporary uploads. Covers legacy migration, role/ownership boundaries, payment
  races, signatures/replayed webhooks, manual/online reconciliation, receipts, returning
  tenancies, archival after occupied deletion, date scheduling and gallery restrictions.
- Frontend: **6 complete Chromium journeys passed**. Covers registration/login, session
  refresh, property/photo/room/tenant management, household changes, partial payments,
  Connect onboarding, checkout cancellation/success, history/PDF download, mobile layout,
  profile save, move-out notices, retained receipts after deletion, logout, tutorial
  completion and retry after a simulated network failure.
- Production frontend build and ESLint pass. Mobile history, settings and moved-out
  dashboard screenshots were inspected. Both dependency audits report **0 vulnerabilities**.
- CI is configured to repeat tests, lint, build and browser checks on Linux; the remote
  CI workflow has not been executed from this session.

## Deployment boundaries
Local tests use a Stripe adapter; live Stripe accounts, platform eligibility, real
checkout/webhook delivery and production hosting have not been exercised. Tests never
use the configured database. Deployment still requires HTTPS and correct cookie/origin
routing, MongoDB replica-set backups, a stable JWT secret, durable upload storage and
Stripe Connect/webhook configuration. Use a shared rate limiter at the gateway for
multiple API instances. Application receipts are payment acknowledgments, not tax invoices.
Back up existing databases before deploying schema changes. Records deleted by older
versions require backups to recover. See README.MD for setup and verification commands.
