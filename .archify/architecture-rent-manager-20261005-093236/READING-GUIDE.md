# Rently: architecture and source-reading guide

This analysis describes the **current working files** in `C:/Rently2.0`, inspected on 5 October 2026. This is a React/Vite web application backed by Express and MongoDB/Mongoose. The repository contains no Android application. There are no Kotlin activities, Retrofit clients, ViewModels, Room database, SQL database, or separately implemented controller/service/repository stack.

Open [the diagram index](index.html) first. The 12 Archify diagrams cover the overall runtime, landlord client, tenant/account client, core backend, backend integrations, login, sessions/logout, tenancy lifecycle, payments, database relationships, bidirectional data flow, and password recovery. Each semantic component has inspected source references. Click a component in Archify to inspect its source passport. Companion [API-ROUTES.md](API-ROUTES.md) contains every registered API operation, and [SOURCE-INVENTORY.md](SOURCE-INVENTORY.md) inventories the 185 source/configuration/documentation files captured for this analysis.

## Evidence identity

The original repository HEAD is `3bbce822f0811bea4fd03a5d7512014709bf309e`, but many implementation files are modified or untracked. Diagram evidence therefore uses a **separate local Git snapshot**, revision `85c2931cfe32576d600c3101c71bb9ba05a96b86`, under `source-snapshot/`. This is not a GitHub commit and does not change the application's Git index, branches or working source files. Archify links use `local-only` mode. The original origin identifies the project, not a remotely published snapshot. `source-manifest.json` records original status and SHA-256 hashes of the captured bytes. Environment secrets, runtime uploads, databases, dependencies, archives and generated builds are excluded.

## Start here: 15 essential files, in reading order

| Order | File | What to learn |
|---|---|---|
| 1 | [frontend/src/main.jsx](../../frontend/src/main.jsx) | Browser entry: ReactDOM, BrowserRouter, global styles, ErrorBoundary. |
| 2 | [frontend/src/App.jsx](../../frontend/src/App.jsx) | Full route tree, AuthProvider, public pages, nested role restrictions and protected layout. |
| 3 | [frontend/src/context/AuthContext/AuthProvider.jsx](../../frontend/src/context/AuthContext/AuthProvider.jsx) | Session bootstrap through `/auth/authCheck`; global `userData` and initial loading state. |
| 4 | [frontend/src/api/client.js](../../frontend/src/api/client.js) | Actual network boundary: native fetch, API base, cookies, JSON/multipart distinction, normalized errors. |
| 5 | [backend/app.js](../../backend/app.js) | Server startup, middleware order, route mounts, raw Stripe webhook, database connection and migration. |
| 6 | [backend/middlewear/authMiddlewear.js](../../backend/middlewear/authMiddlewear.js) | Cookie verification, account lookup, session revocation, `req.userId`, role enforcement. Spelling is exactly `middlewear`. |
| 7 | [backend/controller/authController.js](../../backend/controller/authController.js) | Login, invite-dependent signup, sanitized response, logout cookie clearing. |
| 8 | [backend/model/user.js](../../backend/model/user.js) | Credential verification, bcrypt pre-save hook, roles, Stripe flags and sessionVersion. Read `utils/session.js` alongside it. |
| 9 | [frontend/src/pages/RoomManager/RoomManager.jsx](../../frontend/src/pages/RoomManager/RoomManager.jsx) | A complete feature screen: route IDs, parallel data load, occupant lookup, state and child callbacks. |
| 10 | [backend/controller/houseController.js](../../backend/controller/houseController.js) | Properties/rooms, direct database access, aggregate counts, ownership, editing, deletion and photos. Read `route/houseRoute.js` first. |
| 11 | [backend/controller/tenantContoller.js](../../backend/controller/tenantContoller.js) | Tenant creation, room occupation, bill generation, household members and archival. Filename really is `tenantContoller.js`. |
| 12 | [backend/utils/rentSchedule.js](../../backend/utils/rentSchedule.js) | Monthly bill upserts, UTC due dates, non-destructive extension and computed payment status. |
| 13 | [backend/controller/rentController.js](../../backend/controller/rentController.js) | Rent lists/statistics, manual ledger writes, amount/status validation and checkout conflict rules. |
| 14 | [backend/controller/paymentController.js](../../backend/controller/paymentController.js) | Tenant checkout, Stripe Connect destination, idempotency, reconciliation, cancellation and signed webhook. |
| 15 | [backend/utils/fulfillPayment.js](../../backend/utils/fulfillPayment.js) | Authoritative online-payment write: transaction, provider/balance verification, bill and ledger update. |

After these, read all seven files in `backend/model/`, then `TenantPortalController.js`, `userController.js`, `maintenanceController.js`, `roomDocumentController.js`, `passwordResetController.js` and their utilities. For executable examples, finish with `backend/test/journeys.test.js` and `frontend/e2e/journey.spec.js`.

## What the layers actually do

| Layer | Implementation | Responsibility |
|---|---|---|
| Browser UI | `pages/`, `components/`, React hooks | Screen state, forms, filters, loading/retry, rendering, navigation. |
| Global session state | `context/AuthContext/` | Sanitized current user, startup session check, client route guard. |
| API adapters | `api/auth.js`, `houseApi.js`, `tenantApi.js`, `rentApi.js`, `userApi.js`, `roomDocumentApi.js` | Small functions naming paths/methods; they are not caching repositories. |
| Shared transport | `api/client.js`, plus direct binary `fetch` calls | JSON/multipart requests, browser credentials, HTTP/network error normalization. |
| API registrations | `backend/app.js`, `backend/route/` | Middleware order, endpoint dispatch and role requirements. |
| Security/validation | `backend/middlewear/` | JWT/account/version verification, role gates, ObjectId validation, upload and attempt limits. |
| Business/data access | `backend/controller/`, selected `backend/utils/` | Ownership predicates, business invariants, transactions, queries, external calls and file operations. |
| Persistence | `backend/model/`, MongoDB, filesystem | Document schemas/indexes/hooks, relational references, private/public file storage. |

Most files contain functions and React functional components, not classes. The important schema objects are `userSchema`, `houseModal`, `roomSchema`, `tenantSchema`, `rentPaymentSchema` and the Payment/MaintenanceRequest schemas. Mongoose models are `user`, `house`, `Room`, `tenant`, `RentPayment`, `Payment`, `MaintenanceRequest`.

## Main request and response path

For a property list, the actual path is:

`Properties.jsx useEffect -> houseApi.getHouse -> client.request -> GET /house/getHouse -> app.js CORS/origin/body/cookies -> houseRoute.js requireAuth/requireRole/validateRequest -> houseController.getHouse -> House.find + Room/Tenant aggregation -> controller JSON -> fetch JSON -> setHouses -> HouseList/HouseCard`.

The cookie middleware reads `login`; `requireAuth` verifies JWT signature/expiry, loads the account and compares `sessionVersion`. `requireRole('landlord')` enforces the role; the controller scopes records with `landlordId: req.userId`. The token never comes from a user-supplied landlord ID.

For a room edit, the reverse path is:

`RoomDetails.jsx form -> houseApi.updateRoom -> PATCH /house/updateRoom/:roomId -> houseController.updateRoom -> Room lookup -> parent House ownership -> number/rent/duplicate checks -> Room.findByIdAndUpdate($set, runValidators) -> response -> RoomDetails onUpdate -> RoomManager setRoomInfo`.

There is no intermediate ViewModel, repository or service object. The response normally uses `{success:true,data:...}`; the portal intentionally returns separate `tenant`, `house`, `room`, `rents`, `movedOut` fields. Controllers either forward errors with `next(error)` or return explicit errors; global middleware maps validation/cast errors to 400, duplicate/version conflicts to 409 and production server failures to a generic 500 message. React's `request()` turns failed JSON responses/network failures into values that screens display. Binary responses use separate blob/stream paths.

## Screen-to-API-to-data map

| Screen or interaction | Client adapter / API | Backend handler and data |
|---|---|---|
| Login | `LoginForm -> auth.login -> POST /auth/login` | `authController.loginPost -> User.login -> findOne/bcrypt -> session.sign -> cookie`. |
| Session refresh | `AuthProvider -> auth.authCheck -> GET /auth/authCheck` | `requireAuth -> User.findById/version -> authCheck`. |
| Dashboard | `Dashboard -> houseApi/tenantApi/rentApi`; four concurrent calls | `getHouse`, `getAllRooms`, `getAllTenants`, `getRentStatistics`; House/Room/Tenant/RentPayment. No dashboard endpoint. |
| Property list/add/edit/delete | `Properties/HouseCard/EditHouseDetails -> houseApi`; `/house/*` | `houseController`; ownership, property data, counts, hooks for deletion. |
| Property photos | `HouseImages -> client.request`; multipart PATCH `/house/uploadImages/:houseId` | Multer disk storage -> `houseController.uploadImages`; signature/limits -> `house.images[]`; public `/uploads`. |
| Room list/add/edit | `HouseCard/AddRoomModal/RoomDetails -> houseApi` | `getRooms/addRoom/updateRoom`; Room and parent House. `house` type permits at most one room. |
| Room detail | `RoomManager -> fetchRoomInfo/getHouse`, then `tenantApi.fetchTenantById` | `getRoomInfo/getHouse/getTenantById`; room, property and current occupant. |
| View tenants | `TenantPage -> tenantApi.fetchAllTenants` | `tenantContoller.getAllTenants -> active landlord tenants -> populate Room/House`. |
| Add tenant | `AddTenantModal -> tenantApi.createTenant -> POST /tenant/addTenant` | Transaction: verify house/room, create Tenant/invite, occupy Room, generate RentPayment schedule. Body `_id` is the room ID. |
| Edit tenancy information | `LivingWith -> addLivingWithMember/removeLivingWithMember`; room/property editors | Household names and rental-room/property fields are editable. No arbitrary tenant-profile update route exists. |
| Move tenant out | `TenantDetails -> tenantApi.deleteTenant` | `deleteTenant -> archiveTenant`; pending checkout blocks; preserve account/bills/ledger; vacate Room. |
| Landlord rent manager | `RentManager -> rentApi`; tenant selection, generate/read/update/remind | `rentController`; owner active tenancy; RentPayment + manual Payment; `rentSchedule`. |
| Tenant residence/rent dashboard | `DashBoardTenantPortal -> request('/portal/getTenantResidentInfo')` | `TenantPortalController`; active tenancy by account, populated House/Room, serialized bills; archived fallback. |
| Link next invitation | Tenant dashboard POST `/portal/claim-invite` | Transaction: no active tenancy, matching invited email, unused active invitation -> assign tenantUserId. |
| Online rent | Tenant dashboard POST `/payments/pay-rent`; redirect | `paymentController -> Stripe Checkout/Connect -> fulfillPayment -> RentPayment/Payment`. |
| Payment return | `CheckoutResult`; `/payments/checkout-status` or `/cancel-checkout` | Owner session lookup; Stripe retrieve/expire; idempotent fulfillment or cancel/failure. |
| Payment history/receipt | `LandlordRentHistory -> useLedger`; tenant `RentHistoryPortal`; `/users/getRentHistory`, `/downloadInvoice` | `userController`, paginated landlord `landlordRentHistory` utility; Payment joins/snapshots; PDFKit streams authorized succeeded receipt. |
| Maintenance | `Maintenance -> useLedger + request`; shared role-dependent UI | `maintenanceController`; active submitter, original owner scope, versioned status, comments, private photos, retained historical access. |
| Room paperwork | `RoomDocuments -> roomDocumentApi`; `/house/rooms/:roomId/documents` | `roomDocumentController`; owned Room, metadata in Room.documents, private disk bytes; PDF.js preview. |
| Account profile/password | Settings sections -> `userApi.editUser` | `userController`; authenticated account ID, current password check, Mongoose hashing/version hook, fresh cookie on password change. |
| Payment setup | `PaymentSection -> userApi -> /users/*` | `userController`; Stripe Express account/onboarding/dashboard links, user flags and pending-payment disconnect guard. |
| Logout | `Logout.jsx -> auth.logout -> POST /auth/logout` | `authController.logout` clears cookie; only success clears React context; failures retain session with retry. |

## Database relationships and ownership

MongoDB collections below use Mongoose's default model-name pluralization. All top-level primary keys are `_id: ObjectId`. These references are **not SQL-enforced foreign keys**; `populate()` can return null after intentional property/room deletion.

| Collection/model file | Important references | Important non-reference fields |
|---|---|---|
| `users` / `model/user.js` | Account referenced by landlordId and tenantUserId elsewhere | Unique email, bcrypt password, landlord/tenant role, sessionVersion, hidden reset hash/expiry, stripeAccountId/onboarded, needsTutorial. |
| `houses` / `model/house.js` | landlordId -> users._id | name, address, house/apartment type, public images[]. |
| `rooms` / `model/room.js` | houseId -> houses._id; optional tenantId -> tenants._id (current occupant) | roomNumber, roomRent, roomStatus, roomNotes; embedded documents with `_id`, storageKey, MIME, size/date. |
| `tenants` / `model/tenant.js` | landlordId -> users; optional tenantUserId -> users; houseId -> houses; roomId -> rooms | Contact/birth/move-in details, embedded livingWith names, unique inviteToken, active/moved-out status, movedOutAt, residenceSnapshot. |
| `rentpayments` / `model/rentPayment.js` | tenantId -> tenants; roomId -> rooms; houseId -> houses | Unique tenant/year/month, rentAmount, dueDate, amountPaid, status, paidDate, notes. These are monthly bills. |
| `payments` / `model/payment.js` | tenantId -> tenants; landlordId -> users; rentPaymentId -> rentpayments; roomId -> rooms; houseId -> houses | amount, amountPaidBefore, INR default currency, stripe/manual method, pending/succeeded/failed/cancelled status, Stripe IDs, timestamps, snapshot. These are ledger entries/checkout attempts. |
| `maintenancerequests` / `model/maintenanceRequest.js` | landlordId and tenantUserId -> users; tenantId -> tenants; houseId -> houses; roomId -> rooms | title/description/category/priority/status, resolvedAt, original residence snapshot, embedded photos and activity updates, __v. |

One landlord owns many properties and tenancies. A property has many rooms (restricted to at most one when its type is `house`). A room has at most one active occupant but can have multiple historical Tenant records. A tenant account can have multiple archived tenancies and at most one active tenancy, enforced by a partial unique index. An active invitation can be unclaimed: `tenantUserId` is initially null.

One tenancy has many monthly bills. A bill can have many historical Stripe attempts but at most one pending Payment and at most one manual Payment. The manual entry is cumulative and updated rather than appended for each partial cash payment. The two partial unique indexes enforce these constraints. Stripe session IDs are sparse unique. Maintenance embeds conversation events rather than storing a message collection; Room embeds document metadata rather than storing a contract/document collection.

## Business rules that change the runtime flow

1. **Tenant creation is transactional.** House ownership, room vacancy, tenant creation, conditional room occupation and schedule upserts must succeed together. A MongoDB replica set is required. `transactionAsyncLocalStorage` in app.js propagates the session to nested helpers/model hooks.
2. **Rent generation inserts missing bills only.** `rentSchedule.generate` starts at move-in month and extends at least through the next twelve months from the later relevant horizon. It does not overwrite old bill amounts when Room.roomRent changes. `effectiveStatus` derives overdue/pending/partial/paid on reads using UTC dates; there is no scheduler moving unpaid bills to overdue.
3. **Dashboard totals include the whole generated schedule.** The statistics controller sums returned bills for active tenancies, including future months. The Payment ledger's collected amount is a separate succeeded-payment calculation.
4. **Online payment uses the remaining balance.** A pending record holds amountPaidBefore and the remaining amount. Checkout sends minor units and a landlord Connect destination. Signed webhooks and browser return reconciliation share `fulfillPayment`. That helper checks provider amount/currency/session and the original bill balance before atomically updating RentPayment and Payment; repeated succeeded events return without duplicate credit.
5. **Manual/online writes cannot freely overwrite each other.** Pending checkout blocks manual updates; completed non-manual payment blocks manual mutation. Open checkouts also block tenancy/property/room deletion and Stripe disconnect.
6. **Move-out is archival.** `archiveTenant` copies descriptions into Payment and Tenant snapshots, marks tenancy moved-out and clears the Room occupant pointer. House/Room deletion hooks archive occupants; controller cleanup removes room paperwork/property images. Bills, payments, tenant accounts and maintenance history remain. Historical references may be dangling, so views/receipts use snapshots.
7. **Maintenance access follows original participants.** Submission requires active tenancy; a replacement tenant cannot inherit prior requests. Former tenants retain read-only access to their own history/photos. Landlords can change status/reopen; `__v` rejects stale status updates. Comments are allowed for landlords/current reporting tenancy, with a 1000-event cap.
8. **File bytes and metadata have separate lifecycles.** MongoDB transactions cannot roll back filesystem writes. Controllers/helpers validate content signatures, use exclusive writes, and clean up on failures. Metadata capacity is checked atomically for documents. Private file reads recheck ownership; they are not exposed by Express static middleware.
9. **Authentication is a cookie session backed by account version.** Seven-day HS256 JWT has sub/version, stored in browser HttpOnly `login`, SameSite=Lax and Secure in production. Future fetches use credentials:include. Logout clears one cookie; password changes/resets invalidate previous session versions. The source implements no token refresh endpoint.

## Dependencies that matter

| Dependency / service | Actual integration point |
|---|---|
| React 18 + React Router + Vite | Client entry, route tree, state/components, development/build. |
| Native browser fetch | `api/client.js` JSON/multipart; dedicated blob requests for PDFs/documents. |
| Express 5, cors, cookie-parser | Server dispatch, exact CLIENT_ORIGIN and non-read Origin guard, session cookie parsing. |
| Mongoose 9 + MongoDB replica set | Schemas/indexes, populate/aggregation, transactions, startup tenant index migration. |
| bcrypt + jsonwebtoken | User password hashing/comparison; session signing and HS256/expiry verification. |
| Stripe SDK + Stripe Connect/Checkout | Optional configured online payments, landlord Express account, signed raw-body webhooks. |
| Nodemailer + configured SMTP | Password-reset email only; expiring secret in link fragment. |
| Multer + Node fs | Public property gallery and separately authorized private documents/maintenance photos. |
| PDFKit + PDF.js | Receipt generation on backend; room-PDF preview in browser with locally shipped PDF assets/worker. |
| Playwright + mongodb-memory-server | Isolated integration/browser journeys; local Stripe/mail adapters. |

There is no Docker configuration, SQL server, Redis, external tenant/property API, or automatic email/SMS rent-reminder provider in the inspected source. Stripe/SMTP configuration indicates supported integrations; this analysis does not assert that production credentials or live deployments are operational.

## Supporting code and non-runtime artifacts

`backend/.env.example` and `frontend/.env.example` document configuration names; actual environment files were not copied. `frontend/scripts/copy-pdf-assets.js` runs before dev/build and ships PDF.js support assets locally. `frontend/playwright.config.js` starts isolated backend/frontend ports 3100/5174. `backend/test/harness.js` creates a temporary MongoDB replica set/upload directories, replaces Stripe and mail delivery, and exports the application into a test wrapper; production app.js does not mount its `__test` routes.

`.github/workflows/ci.yml` uses Node 24, backend tests, client lint/build and browser journeys. `PROJECT_REVIEW.md`, `CHANGES_MADE.md`, `CODE_REVIEW`, `documentation`, README files and the frontend archive are supporting/history artifacts rather than runtime registrations. `pages/home/Home.jsx` is commented legacy code and is not mounted in App.jsx. `AppSettingsContext.jsx` defines a provider but the current app does not mount it; currency is INR in active pages. The tour is React Joyride, mounted only for landlords through ProtectedLayout and persisted with `/users/completeTutorial`.

## Validation and limits

The diagram handoff is recorded in `VALIDATION.json` with the specification/artifact hashes, strict artifact checks and automated Chromium browser result for each HTML. Source reference checks run against the separate committed snapshot. Application tests were read to understand behavior; they were not rerun for this documentation-only change. Live MongoDB, real Stripe/SMTP delivery and production deployment were not exercised. Automated diagram checks and optional screenshot inspection are reported separately; neither is a claim that the production application is running.
