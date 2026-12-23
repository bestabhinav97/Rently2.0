# Rently on the existing Ubuntu VPS

This runbook deploys only Rently's frontend and backend at `/var/www/Rently`.
It does not replace the central Nginx/Certbot setup or change Shoply. Run the
commands manually after reviewing the release. All shell examples below use Bash
on Ubuntu unless explicitly marked as build-machine commands.

## Layout and resource budget

```text
HTTPS -> existing central Nginx (external Docker network: proxy)
          /       -> rently-frontend:8080 (unprivileged static Nginx)
          /api/*  -> rently-backend:3000 (one trusted proxy hop; /api removed)
                       -> external Atlas, Stripe TEST mode and optional SMTP
```

There are no host port mappings. Both services join `proxy` with unique Rently
aliases. Only the central proxy owns public ports 80/443. Do not scale the API:
upload admission and authentication limits are per process. Other containers on
`proxy` are trusted peers; do not attach untrusted workloads. If a CDN or another
proxy is added later, review forwarded-header handling before changing hop trust.

The API is capped at 512 MiB/0.75 CPU with a 256 MiB V8 heap, a ten-connection
maximum MongoDB pool per server, no minimum idle pool, and one memory-buffered
private upload request at a time. Document payloads can total 30 MiB per request;
buffers live outside the V8 heap. Overlapping private uploads receive 503 with
`Retry-After: 5`, rather than queuing in memory. Public photos stream to disk.
The static frontend is capped at 64 MiB/0.25 CPU. Both have bounded PID counts,
read-only root filesystems, writable temporary filesystems, dropped capabilities,
and rotated Docker logs (three 5 MiB files per service).

These are starting limits, not a capacity guarantee. On 1.6 GiB RAM/15 GB disk,
measure Shoply and OS headroom first. Build on a separate machine/CI if possible;
build/test processes are not covered by runtime limits. Keep two release image
pairs, monitor uploaded-file growth, and store backups off the VPS. A room can
hold 200 MiB of documents. Do not run broad `docker system prune`, `volume prune`,
or stop the shared proxy/Shoply to make space.

## 1. Preflight and release source

```bash
set -euo pipefail
free -h
df -h / /var/www
docker stats --no-stream
docker system df
docker compose version
docker network inspect proxy
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}'
```

Use a current Docker Compose supporting `config --quiet`, `up --wait`, memory
limits and `bind.create_host_path`. Confirm the central Nginx is already on
`proxy`; this runbook does not reconnect or recreate infrastructure automatically.
Review current DNS A/AAAA records and point only the intended Rently hostname to
this VPS. Remove an unusable AAAA record rather than leaving IPv6 traffic broken.

The supplied repository already has substantial uncommitted changes and untracked
runtime files. Choose and review a complete release source; a plain clone of the
old HEAD may omit required functionality. Do not use `git clean`, `reset --hard`,
or overwrite the existing checkout. Transfer/review the full selected source,
including `backend/assets`, controllers, utilities, tests and frontend source.
Exclude `.git`, `node_modules`, `.env*`, `dist`, generated diagrams, the archive ZIP
and uploads from a source transfer; migrate uploads separately. Include the
non-secret `.env.production.example` explicitly if using an exclusion rule.

Once the reviewed source is at `/var/www/Rently`:

```bash
cd /var/www/Rently
git status --short  # If this is a Git checkout; inspect, do not clean it.
if [ ! -e .env.production ]; then
  cp .env.production.example .env.production
fi
chmod 600 .env.production
openssl rand -hex 48
nano .env.production
```

Paste the generated random value into `JWT_SECRET`. Keep it stable between
releases. Never commit or send the populated file in build contexts. Use a unique
`RENTLY_IMAGE_TAG` for every release, e.g. `20261204-01`, instead of `local`.
Choose a registry prefix if transferring images through a registry.

Set `CLIENT_ORIGIN=https://YOUR_DOMAIN` with no trailing slash/path. Single-quote
secret values in the Compose env file to preserve literal `$` and `#` characters.
URL-encode database password characters in `MONGO_URL`. Keep the database name
explicitly `/rently` (or your chosen dedicated Rently database).

Do not source `.env.production` as a shell script. Compose reads it explicitly:

```bash
dc() { docker compose --env-file /var/www/Rently/.env.production -f /var/www/Rently/compose.prod.yaml "$@"; }
dc config --quiet
```

Use `config --quiet`; full rendered config and `docker inspect` environment output
contain secrets. Production mode, internal ports, storage paths, single-hop trust
and Stripe test mode are fixed in Compose. Development `.env` files and existing
`npm run dev` commands are unchanged.

## 2. Atlas and provider configuration

In Atlas, select the correct project/cluster:

1. In Network Access, add the VPS's actual outbound public IP as `/32` (or its
   exact IPv6 address if used). Obtain it from your VPS provider/network settings.
   Do not use `0.0.0.0/0`. Add a temporary build/test-machine IP only if you must
   test Atlas from there, then remove that entry.
2. In Database Access, create a dedicated Rently user scoped to its database.
   It needs normal reads/writes and index creation/removal for startup migration.
3. Use Atlas's driver SRV URI with the database name and TLS defaults intact.
   Atlas must support this application's multi-document transactions. Do not
   substitute a standalone MongoDB server or add a database container.
4. Ensure VPS egress/DNS allows Atlas, including SRV lookup and the cluster's
   published database endpoints. Take an Atlas snapshot/export before first start.
   Startup migrates legacy tenant status and the active-tenancy uniqueness index;
   duplicate legacy data or insufficient permissions can prevent startup.

Stripe is optional until configured. This portfolio Compose setup accepts only
`sk_test_...` secret keys; a live key prevents application startup. Never put a
Stripe secret in Vite variables. Use a Stripe sandbox/test-mode platform, finish
Connect Express test onboarding, and register this **test-mode** webhook URL:

```text
https://YOUR_DOMAIN/api/webhooks/stripe
```

Set the endpoint's `whsec_...` signing secret and subscribe to:

```text
checkout.session.completed
checkout.session.async_payment_succeeded
checkout.session.expired
checkout.session.async_payment_failed
account.updated
```

For password recovery, set SMTP host/port, sender, and provider credentials.
587 uses STARTTLS (`SMTP_SECURE=false`); 465 uses implicit TLS. Both SMTP username
and password must be supplied together, or omitted together for a trusted relay.
Without SMTP, recovery is unavailable; core login remains functional. Configure
the sender domain and verify delivery with the actual provider.

## 3. Persistent files and migration

Compose deliberately refuses to auto-create missing bind directories. Node runs
as UID/GID `1000:1000`. Use the default data root from the example:

```bash
sudo install -d -m 0750 -o 1000 -g 1000 /var/www/Rently/data
sudo install -d -m 0750 -o 1000 -g 1000 \
  /var/www/Rently/data/uploads \
  /var/www/Rently/data/room-documents \
  /var/www/Rently/data/maintenance
```

If files already exist in this checkout, stop writes in the old Rently instance,
back up the database/files, then copy without renaming or deleting source files:

```bash
cd /var/www/Rently
test ! -d backend/uploads || sudo rsync -a --chown=1000:1000 backend/uploads/ data/uploads/
test ! -d backend/storage/room-documents || sudo rsync -a --chown=1000:1000 backend/storage/room-documents/ data/room-documents/
test ! -d backend/storage/maintenance || sudo rsync -a --chown=1000:1000 backend/storage/maintenance/ data/maintenance/
sudo chown -R 1000:1000 /var/www/Rently/data
sudo find /var/www/Rently/data -type d -exec chmod 0750 {} +
sudo find /var/www/Rently/data -type f -exec chmod 0640 {} +
sudo du -sh /var/www/Rently/data/*
```

If the old process used custom `UPLOAD_DIR`, `ROOM_DOCUMENT_DIR` or
`MAINTENANCE_UPLOAD_DIR`, replace the source paths with those actual locations.
For a remote old host, first use `rsync -a OLD_HOST:/actual/path/` into a staging
directory and copy its contents using the same ownership procedure. On Windows,
SFTP the directories to a staging directory; retain filenames and directory
contents, then run the Ubuntu ownership commands. Do not import a sample database
over existing Atlas data. File paths in Atlas refer to existing filenames/keys.

Public photos are served by Express at `/uploads`, exposed as `/api/uploads`.
Private files are served only through authenticated API routes. Never mount data
into either Nginx webroot or add a private-directory `alias`. No image includes
local `.env`, public uploads, private storage or Windows `node_modules`.

## 4. Build and start Rently

Preferred: on a Linux-capable build machine matching the VPS CPU architecture,
run the same `dc` definition with paths adjusted to its checkout and a local
non-secret environment file. Builds themselves do not need Atlas/Stripe secrets:
the checked-in example is sufficient for Compose interpolation.

```bash
# Build machine, reviewed checkout; set the SAME immutable release tag as the VPS.
export RENTLY_IMAGE_TAG=20261204-01
docker compose --env-file .env.production.example -f compose.prod.yaml config --quiet
docker compose --env-file .env.production.example -f compose.prod.yaml --parallel 1 build --pull
docker image save rently/frontend:$RENTLY_IMAGE_TAG rently/backend:$RENTLY_IMAGE_TAG | gzip > rently-images.tar.gz
scp rently-images.tar.gz YOUR_VPS_USER@YOUR_VPS:/var/www/Rently/
```

Adapt image names if `RENTLY_IMAGE_PREFIX` was changed. Do not copy real production
credentials to a build machine. On the VPS:

```bash
cd /var/www/Rently
gzip -dc rently-images.tar.gz | docker image load
dc config --quiet
dc up -d --no-build --wait --wait-timeout 180
dc ps
dc logs --tail=80 backend frontend
```

If a separate builder is unavailable, ensure spare RAM/disk, then run the following
on the VPS before `up`. This is less suitable for the 1.6 GiB machine:

```bash
dc --parallel 1 build --pull
```

Frontend builds fix `VITE_API_BASE_URL=/api`; no runtime Vite environment variable
is needed. The existing prebuild script copies PDF.js maps/fonts/WASM and worker
assets into the image. The static server explicitly maps `.mjs` to JavaScript so PDF module workers pass
browser MIME checks; `.wasm` is served as `application/wasm`.
Containers restart after crashes/host reboots; a health
check turning unhealthy alone does not trigger a Docker restart. Investigate
failed health checks instead of restarting repeatedly. Startup migrations need
time and a reachable Atlas cluster. Shutdown drains for up to 30 seconds, inside
the backend's 35-second Compose stop grace period.

## 5. Add the central Nginx virtual host manually

First identify the actual proxy container, host configuration directory and mount
paths. These are infrastructure-specific; do not guess or recreate the proxy.

```bash
export NGINX_CONTAINER=YOUR_EXISTING_NGINX_CONTAINER_NAME
export NGINX_HOME="$HOME/docker/nginx"
export DOMAIN=YOUR_RENTLY_DOMAIN
docker inspect "$NGINX_CONTAINER" --format '{{range .Mounts}}{{println .Source "->" .Destination}}{{end}}'
docker inspect "$NGINX_CONTAINER" --format '{{json .NetworkSettings.Networks}}'
docker exec "$NGINX_CONTAINER" nginx -v
docker exec "$NGINX_CONTAINER" nginx -T
```

Confirm `sites-enabled/*` is included inside Nginx's `http` block. The examples
expect container paths `/etc/nginx/sites-available`, `/etc/nginx/sites-enabled`,
`/var/www/certbot` for ACME, and `/etc/letsencrypt` for certificates. If existing
mounts use different ACME/config paths, adapt only the Rently example accordingly.
Record the actual host webroot backing `/var/www/certbot` as `ACME_WEBROOT_HOST`.
If no ACME webroot exists, use the existing Certbot challenge workflow and adapt
the example; this repository cannot infer the missing infrastructure paths.

The following assumes those mappings and a NEW, unused `rently.conf` filename:

```bash
cd /var/www/Rently
test ! -e "$NGINX_HOME/sites-available/rently.conf"
test ! -L "$NGINX_HOME/sites-available/rently.conf"
test ! -e "$NGINX_HOME/sites-enabled/rently.conf"
test ! -L "$NGINX_HOME/sites-enabled/rently.conf"
sed "s/rently.example.com/$DOMAIN/g" deploy/nginx/rently.http.conf.example \
  | sudo tee "$NGINX_HOME/sites-available/rently.conf" >/dev/null
sudo ln -s /etc/nginx/sites-available/rently.conf "$NGINX_HOME/sites-enabled/rently.conf"
docker exec "$NGINX_CONTAINER" nginx -t
docker exec "$NGINX_CONTAINER" nginx -s reload
```

The symlink target is a **container path**, so a dangling link from the host view
can be expected. Verify `nginx -t` inside the container. Do not overwrite another
site or continue to reload if validation fails. On failure, unlink only the new
Rently symlink, fix its configuration, and test again; Shoply files stay intact.
Keep `set -euo pipefail` enabled in this operator shell so failed preconditions
stop execution; if an existing Rently file/link is found, inspect it instead of
re-running the initial installation block.

Issue a certificate using the existing Certbot installation. For a host-installed
Certbot and the confirmed shared host paths:

```bash
export ACME_WEBROOT_HOST=/ACTUAL/HOST/PATH/TO/SHARED/ACME/WEBROOT
export LE_HOST_DIR=/ACTUAL/HOST/PATH/MOUNTED/AS/etc/letsencrypt
export CERTBOT_EMAIL=YOUR_CERTIFICATE_EMAIL
sudo certbot certonly --webroot -w "$ACME_WEBROOT_HOST" \
  --config-dir "$LE_HOST_DIR" --cert-name "$DOMAIN" \
  -d "$DOMAIN" --email "$CERTBOT_EMAIL" --agree-tos --no-eff-email
docker exec "$NGINX_CONTAINER" test -r "/etc/letsencrypt/live/$DOMAIN/fullchain.pem"
```

If Certbot already runs through another mechanism, use that existing mechanism
with the same webroot/domain instead. Do not install a second renewal system.
If the certificate already exists at the expected container paths, skip issuance.

Replace only the new Rently HTTP bootstrap configuration with the HTTPS example:

```bash
sed "s/rently.example.com/$DOMAIN/g" deploy/nginx/rently.conf.example \
  | sudo tee "$NGINX_HOME/sites-available/rently.conf" >/dev/null
docker exec "$NGINX_CONTAINER" nginx -t
docker exec "$NGINX_CONTAINER" nginx -s reload
sudo certbot renew --config-dir "$LE_HOST_DIR" --cert-name "$DOMAIN" --dry-run
```

Ensure the existing renewal workflow reloads central Nginx after a successful
renewal. Reload only after `nginx -t`; do not restart/recreate the central stack.

The HTTPS example resolves variable upstreams through Docker DNS `127.0.0.11`
with a ten-second validity, so recreated containers do not require proxy reloads.
`rewrite ... break` strips `/api` without changing query strings; `proxy_pass`
has no URI suffix and preserves methods, multipart bodies and signed Stripe JSON.
The edge overwrites forwarded headers and connects directly to the API, matching
Express's one-hop trust. Uploads are limited to 40 MiB at the edge and the existing
per-file/count limits in Express. Nginx may spool request bodies to its existing
temporary disk directory: include that use in disk monitoring. Authenticated API
responses are not shared-cacheable. No WebSocket upgrade handling is needed.

## 6. Verify before sharing the portfolio

```bash
dc ps
dc exec -T backend node -e 'fetch("http://127.0.0.1:3000/health").then(async r=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})'
dc exec -T frontend wget -q -O - http://127.0.0.1:8080/healthz
dc exec -T backend id
dc exec -T frontend id
dc exec -T backend node -e 'for(const p of [process.env.UPLOAD_DIR,process.env.ROOM_DOCUMENT_DIR,process.env.MAINTENANCE_UPLOAD_DIR])require("fs").accessSync(p,require("fs").constants.W_OK);console.log("storage writable")'
curl -I "http://$DOMAIN/login"                    # 308 to HTTPS
curl -fsS "https://$DOMAIN/api/health"            # 200, success true
curl -fsS -o /dev/null "https://$DOMAIN/properties/example" # SPA route -> HTML
curl -fsS -o /dev/null "https://$DOMAIN/pdf-assets/standard_fonts/LICENSE_FOXIT"
curl -i "https://$DOMAIN/api/auth/authCheck"       # 401 when anonymous
curl -i "https://$DOMAIN/api/webhooks/stripe" -H 'Content-Type: application/json' --data '{}' # 400/503, never 200 without signature
docker stats --no-stream
df -h /var/www
```

In a browser, register/login with demo accounts, refresh a deep route and verify
the `login` cookie is Secure/HttpOnly/SameSite=Lax. Check property photo uploads,
room PDF preview (including worker/font/WASM requests), download and deletion;
private documents/photos must fail for anonymous and unrelated accounts. Test
three-document multipart uploads, concurrent upload rejection/retry, and the
per-file size limits. Confirm query-bearing filtered history/download endpoints.
Use Stripe test checkout and test onboarding; check the Stripe test dashboard's
webhook delivery logs and confirm a replay does not duplicate ledger entries.
Verify real SMTP password reset, logout, session revocation and receipts.

To verify DNS refresh during a planned Rently-only restart:

```bash
dc up -d --no-build --force-recreate --wait --wait-timeout 180
sleep 12
curl -fsS "https://$DOMAIN/api/health"
curl -fsS -o /dev/null "https://$DOMAIN/login"
```

Do not reload Nginx for that check. Verify Shoply remains reachable after enabling
the new virtual host and after Rently recreation. Do not put real tenant PII into
a public demo; public landlord registration remains enabled.

### Seed the recruiter demo

The login page offers both demo roles once the fictional accounts exist. Run the
seed once with the deployed backend image. Pass a JSON object with `landlord` and
`tenant` passwords on standard input. Each password must satisfy the regular
password policy and be used exclusively for this public demo.

```bash
read -rs -p 'Landlord demo password: ' demo_landlord; printf '\n'
read -rs -p 'Tenant demo password: ' demo_tenant; printf '\n'
printf '%s\0%s\0' "$demo_landlord" "$demo_tenant" |
  dc exec -T backend node -e 'const [landlord, tenant] = require("node:fs").readFileSync(0, "utf8").split("\0"); process.stdout.write(JSON.stringify({landlord, tenant}));' |
  dc exec -T backend node utils/seedDemo.js
unset demo_landlord demo_tenant
```

The accounts are `landlord@demo.rently.example` and `tenant@demo.rently.example`.
The seed adds fictional data in one transaction. Re-running it preserves existing
demo records and passwords. Verify each role from a signed-out browser.

## 7. Backup and restore

Back up Atlas plus **all three** file directories. Atlas tier/snapshot availability
is account-specific. The following alternative requires MongoDB Database Tools
(`mongodump`, `mongorestore`) installed on the host. It stops only Rently's API
while copying so the database metadata and file contents correspond. Run it in
one Bash session after defining `dc` above:

```bash
(
  set -euo pipefail
  umask 077
  BACKUP="/var/www/Rently/backups/$(date -u +%Y%m%dT%H%M%SZ)"
  mkdir -p "$BACKUP"
  # JSON is valid YAML; config keeps the DB URI out of process arguments.
  dc exec -T backend node -e 'process.stdout.write(JSON.stringify({uri:process.env.MONGO_URL}))' > "$BACKUP/mongodump.yml"
  cp .env.production compose.prod.yaml "$BACKUP/"
  trap 'dc start backend' EXIT
  dc stop backend
  mongodump --config "$BACKUP/mongodump.yml" --archive="$BACKUP/database.archive.gz" --gzip
  sudo tar -C /var/www/Rently/data -czf "$BACKUP/files.tar.gz" uploads room-documents maintenance
  sudo chown "$(id -u):$(id -g)" "$BACKUP/files.tar.gz"
  rm -- "$BACKUP/mongodump.yml"
  sha256sum "$BACKUP/database.archive.gz" "$BACKUP/files.tar.gz" > "$BACKUP/SHA256SUMS"
  dc start backend
  trap - EXIT
  printf 'Backup: %s\n' "$BACKUP"
)
```

If `RENTLY_DATA_DIR` differs, use that path in backup/restore commands. Restrict
backup directories to the operator; they contain credentials and private files.
Encrypt and copy the backup off-server, verify checksums, and set retention based
on free disk. Do not leave repeated archives on the 15 GB VPS. Perform a restore
drill against a **separate test database and storage directory** before relying
on this procedure. The application must be the only writer during this backup;
coordinate any other database writers separately.

Restoring production is destructive and must be a deliberate maintenance action:
stop only Rently, preserve the current files/database as another backup, prepare
the matching image release/env, then restore the selected database and files.
Do not restore against Shoply's database. `mongorestore --drop` removes existing
collections within the selected archive database; verify the archive's namespace
and the target URI first. Create a protected restore config without printing it:

```bash
# Set BACKUP to the verified matching backup and confirm its database name is rently.
umask 077
dc exec -T backend node -e 'process.stdout.write(JSON.stringify({uri:process.env.MONGO_URL}))' > "$BACKUP/restore.yml"
dc stop backend
mongorestore --config "$BACKUP/restore.yml" --archive="$BACKUP/database.archive.gz" --gzip --drop --nsInclude 'rently.*'
# Use an EMPTY replacement data directory to avoid mixing old and restored files.
sudo install -d -m 0750 -o 1000 -g 1000 /var/www/Rently/restored-data
sudo tar -C /var/www/Rently/restored-data -xzf "$BACKUP/files.tar.gz"
sudo chown -R 1000:1000 /var/www/Rently/restored-data
sudo find /var/www/Rently/restored-data -type d -exec chmod 0750 {} +
sudo find /var/www/Rently/restored-data -type f -exec chmod 0640 {} +
rm -- "$BACKUP/restore.yml"
# Set RENTLY_DATA_DIR=/var/www/Rently/restored-data in .env.production before up.
nano .env.production
dc up -d --no-build --wait --wait-timeout 180
curl -fsS "https://$DOMAIN/api/health"
```

Adapt the namespace only if your dedicated Rently database uses another name.
Never delete the prior data directory until the restore has been verified.

## 8. Updates and rollback

Before each update: back up, record the current image tag, keep the previous image
pair and configuration, and review database migration compatibility. Transfer the
new images/source without replacing `.env.production` or data. Change only the
release tag, then:

```bash
dc config --quiet
dc up -d --no-build --wait --wait-timeout 180
dc ps
curl -fsS "https://$DOMAIN/api/health"
```

For a code-only rollback compatible with the current database, edit
`RENTLY_IMAGE_TAG` back to the recorded previous immutable tag, then run the same
commands. No central Nginx reload is needed. An image rollback does **not** undo
database migrations or file deletions. If schemas/data are incompatible, enter
maintenance and use the matching database/files backup with the previous images.
Do not automatically restore old data over newer payments.

After seeding the recruiter demo, use an image that enforces read-only demo
access for any code-only rollback.

For a failed initial virtual-host setup, remove only
`$NGINX_HOME/sites-enabled/rently.conf`, run `nginx -t`, and reload the existing
proxy. Leave Shoply configuration and certificates untouched. Stop Rently with
`dc stop` if needed; never run Compose commands against the central stack here.

## Local checks and remaining infrastructure verification

Local development remains `npm ci` / `npm run dev` in each project. Verification:

```bash
(cd backend && npm ci && npm test)
(cd frontend && npm ci && npm run lint && npm run build)
(cd frontend && npm run test:e2e:install && npm run test:e2e)
docker compose --env-file .env.production.example -f compose.prod.yaml config --quiet
docker compose --env-file .env.production.example -f compose.prod.yaml --parallel 1 build
# Disposable local tests; requires openssl and images tagged rently/*:local.
# For different tags set RENTLY_FRONTEND_IMAGE and RENTLY_BACKEND_IMAGE.
node deploy/verify-containers.mjs
```

These tests use an isolated MongoDB replica set and Stripe/mail adapters, not
the configured Atlas database or real payments. The VPS's actual proxy mounts,
certificate renewal command, hostname, Atlas permissions/IP access, live SMTP
delivery and resource headroom must be verified by the operator. They cannot be
deduced from this repository.

Implementation validation: backend tests (14), browser journeys (6), frontend
lint, the `/api` production build and both Linux image builds passed. The local
container smoke test exercises the actual HTTPS template using a temporary
self-signed certificate and an isolated fixture API. It verifies non-root static
serving, PDF assets, API prefix/query/body handling, proxy headers, redirects and
Docker DNS recovery after changing the fixture API IP. It does not use real Atlas,
SMTP, Stripe credentials, the shared `proxy` network, or any VPS infrastructure.
Images measured approximately 28 MB frontend and 93 MB backend on linux/amd64;
future image tags/base updates may change these sizes. Linux `npm ci` exposed two
missing optional peer lock entries (`@emnapi/core` and `@emnapi/runtime`); those
entries were added without replacing the existing dependency entries.
