# Rently

Rental management for landlords and invited tenants. The existing React/Express architecture
is preserved: properties contain rooms, rooms have one tenant, and monthly rent bills feed
landlord reports and the tenant payment portal. Amounts are denominated in INR.

## Run locally
Use Node 24 and MongoDB Atlas or a local MongoDB replica set. Standalone MongoDB cannot run
this project's transactions.

1. In `backend`, run `npm ci`, copy `.env.example` to `.env`, and configure `MONGO_URL`,
   `JWT_SECRET` and `CLIENT_ORIGIN`. Run `npm run dev` or `npm start`.
2. In `frontend`, run `npm ci`, copy `.env.example` to `.env`, and configure
   `VITE_API_BASE_URL`. Run `npm run dev`.
3. Register a landlord, add a property, add a room, and assign a tenant. Share the displayed
   invite code privately with the tenant. Tenant registration must use the invited email.
4. A returning tenant can log in to their existing account and enter a new invitation in
   their dashboard after the previous tenancy ends.

A house has one room; an apartment supports multiple rooms. Move-out archives the tenancy,
marks the room vacant, and displays **You have been moved out** in the tenant account.
Payment history and receipts stay available. Deleting an occupied room or property also
archives its tenants and preserves historical financial records and residence descriptions.
Former tenants can link a new invitation to the same account while keeping their history.
The API safely migrates legacy tenant status and replaces the old account uniqueness index
at startup, allowing archived tenancies plus one active tenancy per account. Back up the
database before deploying schema changes. Previously deleted records cannot be recovered
without backups.

## Properties and room documents
The properties page uses a portfolio list with property identity, type, room totals,
occupancy and management actions. Search, type filtering and sorting remain available.
The Manage dialog combines a property overview, photos, editable details and a room list.
Manage room opens a dedicated page for rent, tenancy, household members and documents.
All pages use the shared login/signup purple brand palette. Public pages and logout share
one responsive layout; failed logout requests can be retried without losing the session.

Open **Properties -> Manage -> Manage room -> Room documents** to upload, preview,
download or remove room paperwork. Supported files are PDF, JPG, PNG and WEBP, up to
10 MB each, 3 per upload and 20 per room. PDF previews include page navigation and
zoom, using a local PDF.js renderer and locally shipped fonts/decoders. Documents are private to the property's
landlord and remain attached when a tenant moves out. Deleting a room or its property
removes its documents; tenant payment history and receipts remain preserved.

Files are stored separately from public property photos in `backend/storage/room-documents`.
Optional `ROOM_DOCUMENT_DIR` sets an absolute private storage directory. It cannot be
inside public image uploads. Keep this directory on durable storage and back it up
alongside MongoDB. Existing room records receive the document field's empty default;
no document migration is required.

## Login, signup and password recovery
Login, signup, forgotten-password and reset-password screens share a responsive layout.
Signup still accepts landlord invitations and preserves tenant account roles.

Choose **Forgot password?** on the login screen and enter the account email. If the account
exists, a single-use link is sent to its registered email. Links expire after 30 minutes;
requesting another replaces the previous link. Resetting a password signs out all previous
sessions. Changing a password in Settings also invalidates other sessions while keeping
the current browser signed in. Changing the account email invalidates pending reset links.

Configure these values in `backend/.env`, then restart the API:

```dotenv
SMTP_HOST=smtp.your-provider.example
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
MAIL_FROM=Rently <no-reply@your-domain.example>
CLIENT_ORIGIN=https://your-rently-domain.example
```

Use your provider's SMTP credentials and authorized sender address. Port 587 requires
STARTTLS; port 465 uses implicit TLS (`SMTP_SECURE=true`). Username/password may both be
omitted for a trusted SMTP relay. TLS certificate checks remain enabled. `CLIENT_ORIGIN`
provides the trusted link destination and must use HTTPS in production. No reset secrets
are returned by APIs or printed to logs; only token hashes and expiry dates are stored.
The token travels in the link fragment so it is absent from HTTP access logs/referrers.

Without mail configuration, recovery returns a service-unavailable error. Responses for
known and unknown accounts are identical when configured; delivery runs outside the response
to prevent SMTP timing or errors revealing an account. Failed sends invalidate that link and
log only an error code. Monitor these failures and provider delivery reports. Recovery is
limited to 5 requests per email and 20 per IP in 15 minutes. Multiple API instances need
shared limits at the gateway. SMTP credentials must stay out of source control.

The test harness captures mail locally and checks the actual template/link, reset flow,
expiry, replay protection and session revocation. Live SMTP delivery still requires
verification with your configured provider. Tests never send external email.

## Payments and reminders
Configure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` for online payments. Landlords
complete Stripe Connect onboarding in Settings. The public webhook endpoint is
`POST /webhooks/stripe`. Subscribe to `checkout.session.completed`,
`checkout.session.async_payment_succeeded`, `checkout.session.expired`,
`checkout.session.async_payment_failed` and `account.updated`.

Checkout charges the remaining balance after manually recorded payments. Return pages
reconcile provider status; cancellation releases the pending attempt. Webhooks are signed
and payment fulfillment is idempotent. Manual payments also appear in history and have
receipts. Landlords cannot overwrite a completed online payment.

Email and SMS reminder buttons open editable drafts in the user's email/messaging app.
They do not claim automatic delivery and do not require messaging-provider credentials.

## Maintenance requests

Active tenants can open **Maintenance** from their sidebar or **Report a maintenance
issue** from the dashboard. Requests include a title, description, category, priority
and up to three JPG/PNG/WEBP photos (5 MB each). Landlords see their tenants' requests
under **Maintenance** and can open a room's filtered requests from room management.
Both sides can exchange messages; landlords move requests between Open, In progress
and Resolved, including reopening completed work. The activity log records messages
and status changes. Refresh a request to see new updates from the other account.

Requests retain their original property, room and tenant details after move-out or
property/room deletion. Former tenants retain read-only access to their requests,
photos and messages. A replacement tenant cannot access a previous tenant's requests.
Only the reporting tenant and original landlord can read attached photos.

Photos are stored in `backend/storage/maintenance` by default. Optional
`MAINTENANCE_UPLOAD_DIR` sets an absolute private directory; it must be separate from
public `UPLOAD_DIR`. Include this directory in durable storage and backups alongside
the database and room documents. Submission limits are ten attempts per tenant in
15 minutes. Conversations allow up to 1,000 activity entries per request.

Authenticated APIs: `GET/POST /maintenance`, `GET /maintenance/:requestId`,
`PATCH /maintenance/:requestId/status`, `POST /maintenance/:requestId/comments` and
`GET /maintenance/:requestId/photos/:photoId`. Creation uses multipart fields
`title`, `description`, `category`, `priority` and optional `photos`. Status changes
send `{status, version}` with the current request `__v`; stale updates return 409.
Comments send `{body}`. Lists accept `page`, `limit`, `status`, `priority`, `houseId`,
`roomId` and `search`, and return pagination, status counts and property options.

## Landlord rent history

Landlords now have a **Rent History** sidebar page at `/rent-history`. It reads the
existing payment ledger, including manual entries and online checkout attempts,
with property, status, payment-method, date and tenant/property/room search filters.
The page shows paginated results, completed/pending counts and collected amounts
grouped by currency. Only successful payments count as rent collected. Date filters
use the paid date, falling back to creation date for unpaid attempts, with inclusive
UTC calendar-day bounds. Manual records show the current cumulative amount for a bill.

Completed payments have authenticated PDF receipts. Archived property/tenant details
and receipts remain accessible after move-out and property deletion. The page provides
loading, empty, error/retry and receipt download feedback and works on mobile.

`GET /users/getRentHistory?page=1` enables the landlord's paginated response, with
optional `limit`, `houseId`, `status`, `method`, `from`, `to` and `search`. The default
history response and existing tenant history page retain their previous behavior.

## Verification
In `backend`: `npm test`.
In `frontend`: `npm run lint`, `npm run build`, `npm run test:e2e:install`, then
`npm run test:e2e`.

Tests create an isolated MongoDB replica set and temporary upload directory. The browser
suite uses ports 3100 and 5174 and local Stripe and email adapters. It verifies user interactions,
API ownership boundaries, checkout cancellation/success, history, PDF downloads, refresh,
mobile layouts, onboarding tour, complete password recovery and session revocation. It never calls real Stripe or the configured
database. First run may download MongoDB and Chromium. Windows PowerShell users can use
`npm.cmd` if script execution policy blocks `npm.ps1`.

## Production configuration
For the two-container Ubuntu VPS setup behind an existing central Nginx proxy,
see [DEPLOYMENT.md](DEPLOYMENT.md). It includes production Docker images,
`compose.prod.yaml`, environment setup, upload migration, HTTPS, backups and rollback.

Serve the frontend build with SPA history fallback. Use HTTPS, a stable randomly generated
JWT secret of at least 32 characters, exact public `CLIENT_ORIGIN` and frontend API URL,
a MongoDB replica set with backups, and durable upload storage. Optional `UPLOAD_DIR` sets
an absolute upload directory; otherwise uploads live in `backend/uploads`.

Frontend/API hosting must permit the existing Secure, HttpOnly, SameSite=Lax cookie
(same-site domains or a same-origin proxy). Configure a real Stripe Connect platform,
webhook signing, account capabilities and test-mode payments before enabling live payments.
In-memory auth rate limits are per API process; distributed hosting needs a shared limit
at the gateway. Application receipts are payment acknowledgments, not tax invoices.

Build, local tests and dependency audits do not substitute for deployment, backup,
provider-account or real Stripe verification. See `PROJECT_REVIEW.md` for the repair report.
