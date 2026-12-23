# Rently

Rently helps landlords track rent and occupancy room by room. Tenants can check what they owe, download receipts and follow up on repairs in their own portal.

[Open the live demo](https://rently-swe.duckdns.org/login) · [View CI runs](https://github.com/bestabhinav97/Rently2.0/actions/workflows/ci.yml?query=branch%3Amain)

Choose **Try as landlord** or **Try as tenant**. Both demos are read-only and use fictional data. No password is needed. Log out to switch roles.

![Landlord dashboard showing rent collected, outstanding balances, overdue tenants and occupancy](docs/screenshots/dashboard.png)

## Explore both sides of a tenancy

**As a landlord**, start with overdue rent, then open a property to see which rooms are occupied. The rent ledger records full and partial payments in INR. Maintenance requests keep photos and replies together.

**As a tenant**, check the next payment date, review past bills or open a repair request to read the landlord's reply.

| Properties | Tenant portal |
| --- | --- |
| [![Property photos, addresses and room availability](docs/screenshots/properties.png)](docs/screenshots/properties.png) | [![Tenant view of upcoming rent and room details](docs/screenshots/tenant.png)](docs/screenshots/tenant.png) |

[View a maintenance conversation](docs/screenshots/request.png)

## Run locally

The React and Vite frontend talks to an Express API backed by MongoDB and Mongoose. Use Node.js 24 and MongoDB Atlas or a local replica set for transactions.

1. In both `backend` and `frontend`, run `npm ci` and copy `.env.example` to `.env`.
2. In `backend/.env`, set `MONGO_URL` and a random `JWT_SECRET` of at least 32 characters. Keep `CLIENT_ORIGIN=http://localhost:5173`.
3. In `frontend/.env`, keep `VITE_API_BASE_URL=http://localhost:3000`.
4. Run `npm run dev` in each directory in separate terminals. Open [localhost:5173](http://localhost:5173) and register a landlord to create your first property.

## Tests

Run `npm test` in `backend`. In `frontend`, run `npm run lint` and `npm run build`. Install Chromium once with `npm run test:e2e:install`, then run `npm run test:e2e` for the Playwright suite.

[Developer guide](docs/guide.md) · [Docker deployment](docs/DEPLOYMENT.md) · [Design guidelines](docs/DESIGN.md)
