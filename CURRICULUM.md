# Production Reverse Proxy for the Docker Todo App

## Track outcome

You will replace the temporary `vite preview` proxy inside `docker-beginner-simulation`'s `client` container with a dedicated Nginx reverse proxy (`gateway`). By the end of the track, `gateway` owns ports `80`/`443`, TLS termination, security headers, rate limiting, probe filtering, compression, caching, and upstream routing — while `client` (pure static Nginx) and `server` (Express API) stay isolated on the internal Docker network across dev, E2E test, CI, and EC2 production.

This project-first track builds on your completed Docker and CI/CD (Stages 1–8) pipeline on EC2 (`s3nsh1-dev.online`, `3.7.136.55`) and your hand-written Nginx exercise in `my_first_rp_app_taught_my_nana_tech`.

## Target architecture contract

- `gateway` is the only service publishing host ports (`80` and `443` in production; `3000:80` in dev/E2E test). `client` and `server` expose internal ports only.
- HTTP on port `80` redirects to HTTPS on port `443` (with CI/localhost healthchecks handled cleanly).
- `gateway` terminates Let's Encrypt TLS for `s3nsh1-dev.online` with automated renewal and `Strict-Transport-Security`.
- `/api/*` proxies to `server:5000`; all other valid routes proxy to `client:80` (pure static SPA delivery).
- Security headers (`nosniff`, `DENY`, `Referrer-Policy`, `CSP`), `/api/` rate limiting (`429`), dotfile/recon blocking, method filtering, `gzip`, and `Cache-Control` are enforced at `gateway`.
- CI validates `nginx -t`, runs Playwright E2E against the `gateway` stack, publishes `gateway`/`client`/`server` images to GHCR, and preserves your automated EC2 rollback safety net.

## Prerequisites

- Working CI/CD pipeline (Stages 1–8 complete) deploying `docker-beginner-simulation` to EC2 (`3.7.136.55`) with automated rollback.
- Domain `s3nsh1-dev.online` on Hostinger DNS and repository `s3nsh1-dev/docker-beginner-simulation`.
- Basic familiarity with `nginx.conf` blocks (`events`, `http`, `upstream`, `server`, `location`, `proxy_pass`).

## Stages

## Stage 1: Reverse proxy mechanics & dissecting the current edge

**Status:** Completed

Understand why `docker-beginner-simulation` currently exposing `vite preview` on port `3000` (`prod-compose.yaml` maps `80:3000`) is unsafe and tightly coupled for production, and learn the core Nginx execution rules needed to write `gateway/nginx.conf` from scratch.

**Capstone work:**
- Inspect `client/Dockerfile`, `client/vite.config.ts`, `compose.yaml`, `test-compose.yaml`, and `prod-compose.yaml` to map every duty `client` currently holds (static bundle serving, `/api` proxying to `server:5000`, host port exposure).
- Learn the Nginx mechanics not covered in basic tutorials:
  - Full `/etc/nginx/nginx.conf` (`events {}`, `http {}`) vs. `/etc/nginx/conf.d/*.conf` (`server {}` drop-ins).
  - `location` matching order (`=` exact → `^~` priority prefix → `/` longest prefix → `~`/`~*` regex) so `/api/`, `/`, `/.env`, and `/assets/*` never conflict.
  - The `proxy_pass` trailing-slash rule (`http://server:5000` preserves `/api/...`; `http://server:5000/` strips `/api/`).
  - Docker embedded DNS (`127.0.0.11`) and why hardcoded container IPs break on container recreation.
- Sketch the split between `gateway`, `client`, and `server`.

**Stage assessment (MCQ.html):** `vite preview` coupling vs. dedicated gateway, `nginx.conf` vs. `conf.d` contexts, `location` precedence, `proxy_pass` URI/trailing-slash behavior, and Docker internal DNS.

**Ready to continue when:** You can trace a request through `compose.yaml` / `prod-compose.yaml` today, predict which `location` block matches any URL, and explain why renewing a TLS cert or changing a rate limit should never rebuild `client`.

## Stage 2: Dedicated `gateway` container across dev, test, and prod

**Status:** Completed

Introduce the `gateway` container and wire it through local dev, Playwright E2E, GHCR publishing, and production Compose so every environment tests the same reverse-proxy topology before code reaches EC2.

**Capstone work:**
- Create `gateway/Dockerfile` (`nginx:stable-alpine`) and a clean `gateway/nginx.conf` routing `/api/` → `http://server:5000` and `/` → `http://client:80`.
- Replace `vite preview` in `client/Dockerfile` with a minimal internal static-only `client/nginx.conf` (`try_files $uri $uri/ /index.html;` on port `80`, no `proxy_pass`, no host `ports:`).
- Update `compose.yaml` (`gateway` binds `3000:80`), `test-compose.yaml` (`gateway` binds `3000:80` for `client/playwright.config.ts`), `prod-compose.yaml` (`gateway` is the only container binding `80:80`, with `depends_on` `service_healthy` for `client` and `server`), and `.github/workflows/ci.yml` (`publish-images` builds and pushes `-gateway` to GHCR).
- Verify `pnpm test:e2e` and `docker compose -f compose.yaml up --build` both serve UI and `/api/todos` through `gateway`.

**Stage assessment (MCQ.html):** 3-container Compose networking, `ports` vs. `expose`, `depends_on` health conditions, static `client` vs. `gateway` Nginx separation, and keeping dev/test/prod Compose in sync.

**Ready to continue when:** `compose.yaml` and `test-compose.yaml` pass `pnpm test:e2e` through `gateway`, only `gateway` publishes host ports, and `client` no longer runs `vite preview` or `/api` proxy rules.

## Stage 3: Upstreams, forwarded identity, logging, timeouts, and error pages

**Status:** Completed

Configure `gateway` as an observable, defensive reverse proxy: `upstream` blocks, real client IP forwarding into Express, structured access logs, backend-protecting timeouts, and safe error pages.

**Capstone work:**
- Define `upstream` blocks for `client` and `server`; understand **static `upstream` DNS caching** in Nginx OSS (resolves container IPs once at startup vs. `resolver 127.0.0.11` + variable `proxy_pass` when `server` recreates, and how `least_conn` / `max_fails` / `fail_timeout` scale to multiple replicas).
- Add `proxy_set_header` for `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto`, and configure `app.set("trust proxy", 1)` in `server/src/index.ts` so Express resolves real client IPs.
- Add a custom `log_format` logging `$remote_addr`, `$http_x_forwarded_for`, `$upstream_addr`, `$status`, `$request_time`, and `$upstream_response_time`.
- Tune `proxy_connect_timeout`, `proxy_read_timeout`, `proxy_send_timeout`, and `proxy_buffering`.
- Serve custom `502.html` and `504.html` pages (via `proxy_intercept_errors` / `error_page`) without leaking internal hostnames or stack details.

**Stage assessment (MCQ.html):** Static `upstream` DNS caching vs. `resolver`, `X-Forwarded-*` + Express `trust proxy`, timeout/buffering trade-offs, structured proxy logging, and information leakage in error pages.

**Ready to continue when:** `gateway` logs show `$upstream_addr` and timing, Express logs/reads the forwarded client IP, and stopping `server` serves your clean `502.html`.

## Stage 4: Compression and asset caching

**Status:** Current

Accelerate page loads and cut EC2 bandwidth by compressing proxied responses at `gateway` and splitting browser cache rules between hashed Vite assets and `index.html`.

**Capstone work:**
- Enable `gzip` for `text/html`, `application/json`, `text/css`, `application/javascript`, and `image/svg+xml`, configure `gzip_min_length` and `gzip_vary on`, and set **`gzip_proxied any;`** so Nginx actually compresses responses proxied from `client` and `server`.
- Set `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/` files and `Cache-Control: no-cache` on `index.html`.
- Learn Nginx's **`add_header` inheritance rule**: any `add_header` inside a `location` block drops all `add_header` directives from the parent `server` block (preventing header loss when adding security headers in Stage 5).
- Verify with `curl -H "Accept-Encoding: gzip" -I`.

**Stage assessment (MCQ.html):** Why `gzip_proxied any` is required on a reverse proxy, `gzip_min_length` trade-offs, content-hash cache busting vs. `no-cache` HTML, and `add_header` inheritance.

**Ready to continue when:** Hashed `.js`/`.css` assets return `max-age=31536000, immutable`, `index.html` returns `no-cache`, and proxied `/api/todos` JSON returns `Content-Encoding: gzip`.

## Stage 5: Security hardening, rate limiting, and probe filtering

**Status:** Pending

Protect the Express API from brute-force/DoS, enforce browser security headers, and drop automated scanner probes at the edge. (Motivated by real probe traffic from `186.247.173.32` observed in EC2 logs — enumeration of `/api/config`, `/api/keys`, `/.env`, `/swagger.json`, followed by brute-force requests.)

**Capstone work:**
- Add `limit_req_zone` + `limit_req` scoped to `/api/` with a sensible `burst`, and set **`limit_req_status 429;`** (overriding Nginx's default `503`).
- Hide Nginx version via `server_tokens off;`.
- Add security headers using **`always`** (so headers still appear on `403`/`404`/`429`/`502` responses without colliding with Stage 4's `location` `add_header` blocks): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and a starter `Content-Security-Policy` verified against the Todo React UI.
- Block dotfiles (`location ~ /\. { deny all; }`) and common recon paths (`/swagger.json`, `/openapi.json`, `/wp-admin`) before SPA routing returns `200 index.html`.
- Restrict HTTP methods to `GET`, `POST`, `PATCH`, `DELETE`, `OPTIONS`, `HEAD` (rejecting others with `405`).
- Verify `429` burst limiting, `curl -I` headers, `curl /.env` (`403`/`404`), and unsupported method (`405`).

**Stage assessment (MCQ.html):** `limit_req_zone` leaky-bucket behavior, `limit_req_status 429`, `add_header ... always` and block inheritance, CSP directive scoping, dotfile/recon filtering, and method restriction.

**Ready to continue when:** `curl -I` shows all security headers (even on errors), `Server:` hides the Nginx version, rapid `/api/` requests return `429`, `/.env` returns `403`/`404`, and unsupported methods return `405`.

## Stage 6: DNS and TLS termination with Let's Encrypt

**Status:** Pending

Configure `s3nsh1-dev.online` DNS, obtain a Let's Encrypt certificate on EC2, terminate HTTPS at `gateway`, and redirect HTTP traffic without breaking local dev, CI E2E, or EC2 deploy healthchecks.

**Capstone work:**
- Point an `A` record for `s3nsh1-dev.online` to `3.7.136.55` in Hostinger DNS and open port `443` in the EC2 security group.
- Obtain certificates with Certbot (`--webroot` serving `/.well-known/acme-challenge/` through port `80` vs. `--standalone`) and mount `/etc/letsencrypt` read-only into `gateway` in `prod-compose.yaml` (publishing `80:80` and `443:443`).
- Configure `listen 443 ssl` (`TLSv1.2 TLSv1.3`, `ssl_certificate`, `ssl_certificate_key`, `Strict-Transport-Security`) and a port `80` `301` redirect to `https://$host$request_uri`.
- Keep dev/E2E (`compose.yaml`, `test-compose.yaml` on HTTP `:3000`) and EC2 deploy healthchecks in `.github/workflows/ci.yml` (`curl -sf http://localhost/api/health`) working cleanly alongside the port-80 redirect (e.g., separate prod TLS config/template and explicit healthcheck/loopback handling).
- Verify `curl -I https://s3nsh1-dev.online`, `curl -I http://s3nsh1-dev.online`, and `certbot renew --dry-run`.

**Stage assessment (MCQ.html):** DNS `A` records, ACME challenge flow (`--webroot` vs `--standalone`), TLS termination boundary, `301` redirects vs. deploy healthchecks, HSTS, and automated renewal.

**Ready to continue when:** `https://s3nsh1-dev.online` serves the app with a valid Let's Encrypt certificate, `http://s3nsh1-dev.online` returns `301` to HTTPS, `certbot renew --dry-run` passes, and CI/CD deploys still pass healthchecks.

## Stage 7: Zero-downtime reloads & CI `nginx -t` gating

**Status:** Pending

Catch broken Nginx configs in GitHub Actions before deployment and apply proxy/certificate changes on EC2 without restarting containers or dropping live connections.

**Capstone work:**
- Add an `nginx -t` validation step in `.github/workflows/ci.yml` on PRs and pushes — ensuring CI validates cleanly even when EC2 `/etc/letsencrypt` certificate files do not exist on the GitHub runner (e.g., ephemeral dummy certs or decoupled HTTP/TLS config checks).
- Modify a `gateway` setting (such as rate-limit burst), validate with `nginx -t`, and reload live via `docker compose -f prod-compose.yaml exec gateway nginx -s reload` (and pair a Certbot deploy hook for renewals).
- Verify existing connections drain cleanly without container restarts.

**Stage assessment (MCQ.html):** `nginx -t` syntax and referenced-file checks, CI validation with TLS configs, `nginx -s reload` master/worker lifecycle, and renewal reload hooks.

**Ready to continue when:** Invalid `gateway` configs fail CI before `publish-images`, and a live rate-limit or cert reload completes with zero container restarts or dropped requests.

## Stage 8: Production proxy & pipeline operations drill

**Status:** Pending

Operate the full stack (`gateway` + `client` + `server` + TLS + CI/CD rollback) as one resilient system and build a recovery playbook.

**Capstone work:**
1. Push the full 3-container HTTPS stack through `.github/workflows/ci.yml` and verify end-to-end delivery.
2. Intentionally introduce an Nginx syntax error on a test branch/PR and confirm CI `nginx -t` stops it before `publish-images` or EC2.
3. Trigger your existing `/api/health` failure drill to verify CI/CD auto-rollback restores the previous healthy `gateway` + `client` + `server` release tag cleanly.
4. Audit the live production edge: HTTP→HTTPS `301`, valid cert, all security headers (including on error status codes), `429` rate limit, `/.env` blocked, `gzip`, and `Cache-Control`.
5. Document a concise incident runbook mapping symptoms (`502`, `504`, `301` loop, `429`, TLS failure, CI failure) to the exact inspection command and rollback steps.

**Stage assessment (MCQ.html):** Multi-layer failure triage (CI vs. GHCR vs. `gateway` vs. `client` vs. `server`), `nginx -t` gating, rollback verification, TLS operations, and the production hardening checklist.

**Ready to finish when:** You can ship changes through CI/CD, diagnose which layer failed (`nginx -t`, `gateway`, `client`, `server`, or TLS), roll back cleanly, and explain every directive in `gateway/nginx.conf`.
