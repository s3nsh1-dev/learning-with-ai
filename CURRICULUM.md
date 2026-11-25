# Production Reverse Proxy for the Docker Todo App

## Track outcome

You will add a dedicated production reverse proxy to
`docker-beginner-simulation`. The project currently bundles static file
serving and API proxying inside the same client container's Nginx config.
By the end of this track the architecture separates those concerns into a
gateway container that owns TLS termination, security headers, rate
limiting, and upstream routing — while the client and server containers
stay internal.

This is a project-first track for a software engineer who completed the
CI/CD capstone and wants to understand how Nginx reverse proxies work in
production. Every stage modifies a real part of the Todo app running on
EC2 at `s3nsh1-dev.online`. The final result is deliberately scoped to a
single-server deployment but uses the configuration patterns found in
production systems: named upstreams, `X-Forwarded-*` header propagation,
security header hardening, Let's Encrypt TLS, and graceful reloads.

## Capstone contract

- The gateway container is the only service exposing host ports (80 and
  443). The client and server containers have no published ports.
- HTTP requests on port 80 redirect unconditionally to HTTPS on port 443.
- The gateway terminates TLS with a valid Let's Encrypt certificate for
  `s3nsh1-dev.online`.
- `/api/*` requests are proxied to the Express server container. All
  other requests serve the React static build from the client container.
- Security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`,
  `Content-Security-Policy`), rate limiting on `/api/`, gzip compression,
  and asset caching are enforced at the gateway level.
- The existing CI/CD pipeline deploys the updated 3-container stack.
- A bad Nginx configuration is caught before deployment reaches EC2.

## Prerequisites

- Completed CI/CD capstone (Stages 1–7) with a working pipeline
  deploying to EC2.
- A running EC2 instance at `3.7.136.55` with Docker, Compose, and the
  Todo app stack.
- The domain `s3nsh1-dev.online` with DNS managed via Hostinger.
- GitHub repository `s3nsh1-dev/docker-beginner-simulation`.

## Acceptance criteria

- The lesson page renders correctly at desktop and phone widths, preserves
  topic state, requires explicit completion, and has working keyboard
  controls.
- `docker compose config` validates the production file with three
  services: `gateway`, `client`, and `server`.
- `curl -I https://s3nsh1-dev.online` returns `200` with the full set of
  security headers and a valid TLS certificate.
- `curl -I http://s3nsh1-dev.online` returns a `301` redirect to the
  HTTPS URL.
- A deliberately invalid Nginx config fails CI before reaching EC2.
- The CI/CD rollback safety net (from the CI/CD track) still functions
  when the gateway container fails its healthcheck.

## Stages

## Stage 1: Deconstruct the current architecture

**Status:** Current

Understand why the current single-container Nginx setup works for
development but creates problems in production. Learn the gateway
pattern: one container owns the public edge (ports, TLS, headers), while
backend containers stay internal and replaceable.

**Capstone work:** Map the current Nginx config inside the client
container. Identify every responsibility it currently holds (static file
serving, `proxy_pass` to Express, port 80 exposure). Draw the boundary
between what belongs to a gateway and what stays in the client.

**Stage assessment (MCQ.html):** Complete the Stage 1 assessment covering
single-responsibility containers, Docker internal DNS, the gateway
pattern, and why mixing concerns in one Nginx config creates coupling.

**Ready to continue when:** You can explain why adding TLS to the current
client container would force a rebuild of the React app's image every
time a certificate renews.

## Stage 2: The dedicated reverse proxy container

**Status:** Current

Split the gateway into its own service in `docker-compose.prod.yml`.
Learn how Docker Compose internal DNS resolves service names, how
`depends_on` controls startup order, and how the client container
simplifies to a pure static file server.

**Capstone work:** Create a `gateway/` directory with its own
`Dockerfile` and `nginx.conf`. Update `docker-compose.prod.yml` to add
the `gateway` service as the only container exposing port 80. Remove the
`proxy_pass` directive and port mapping from the client container. Verify
the stack starts and serves both static files and API responses through
the gateway.

**Stage assessment (MCQ.html):** Complete the Stage 2 assessment covering
Compose service networking, DNS resolution by service name, `depends_on`
semantics, and the split between gateway and client Nginx configs.

**Ready to continue when:** `docker compose up` starts three containers,
only the gateway binds to port 80, and both `http://localhost/` and
`http://localhost/api/health` respond correctly.

## Stage 3: Upstream routing, headers, and error pages

**Status:** Pending

Configure the gateway to be a proper reverse proxy: named upstreams,
forwarded client identity, timeouts that protect backends from slow
clients, and custom error pages that don't leak internal details.

**Capstone work:** Define `upstream` blocks for `client` and `server`.
Add `proxy_set_header` for `Host`, `X-Real-IP`, `X-Forwarded-For`, and
`X-Forwarded-Proto`. Set `proxy_connect_timeout`, `proxy_read_timeout`,
and `proxy_send_timeout`. Configure `proxy_buffering` and buffer sizes.
Create custom `502.html` and `504.html` error pages that display a
user-friendly message without revealing container names or stack details.

**Stage assessment (MCQ.html):** Complete the Stage 3 assessment covering
`upstream` blocks, `X-Forwarded-*` header semantics, timeout tuning,
buffering trade-offs, and information leakage through error pages.

**Ready to continue when:** The Express server logs show
`X-Forwarded-For` with the real client IP, not the Docker bridge IP, and
stopping the server container shows a clean 502 page instead of the
default Nginx error.

## Stage 4: Compression and asset caching

**Status:** Pending

Reduce bandwidth and accelerate page loads by compressing responses at
the gateway and setting cache headers that let browsers skip redundant
downloads.

**Capstone work:** Enable `gzip` for `text/html`, `application/json`,
`text/css`, `application/javascript`, and `image/svg+xml`. Set
`gzip_min_length` to skip tiny responses. Add `Cache-Control` headers:
`public, max-age=31536000, immutable` for Vite's hashed asset filenames,
and `no-cache` for `index.html` so users always get the latest app shell.
Verify with `curl -H "Accept-Encoding: gzip" -I` that responses include
`Content-Encoding: gzip`.

**Stage assessment (MCQ.html):** Complete the Stage 4 assessment covering
gzip MIME types, `gzip_min_length` trade-offs, content-hash cache
busting, and why `index.html` must never be cached immutably.

**Ready to continue when:** Hashed `.js` and `.css` files return a
1-year `Cache-Control` header, `index.html` returns `no-cache`, and JSON
API responses are gzip-compressed.

## Stage 5: Security hardening, rate limiting, and request filtering

**Status:** Pending

Protect the Express API from abuse, configure the security headers that
browsers rely on to prevent XSS, clickjacking, and MIME sniffing, and
filter out reconnaissance probes before they reach the application.
(Motivated by a real probe from `186.247.173.32` observed in production
logs — endpoint enumeration of `/api/config`, `/api/keys`, `/.env`,
`/swagger.json`, followed by registration brute-force attempts.)

**Capstone work:** Add `limit_req_zone` scoped to `/api/` endpoints with
a reasonable burst. Hide server identity with `server_tokens off`. Add
response headers: `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
and a starter `Content-Security-Policy`. Block dotfile access
(`/.env`, `/.git`, `/.htaccess`) with a `location ~ /\. { deny all; }`
rule so the SPA catch-all never serves `index.html` for sensitive paths.
Deny known recon paths (`/swagger.json`, `/openapi.json`, `/wp-admin`)
that scanners probe on every public server. Restrict HTTP methods to
only those the Todo app uses (`GET`, `POST`, `PATCH`, `DELETE`,
`OPTIONS`, `HEAD`), rejecting everything else with `405`. Verify rate
limiting by sending rapid requests with a shell loop and confirming
`429 Too Many Requests`.

**Stage assessment (MCQ.html):** Complete the Stage 5 assessment covering
`limit_req_zone` mechanics, burst vs. delay, `server_tokens`, each
security header's purpose, CSP directive scoping, dotfile blocking,
recon path filtering, and HTTP method restriction.

**Ready to continue when:** `curl -I` shows all five security headers,
rapid API requests return `429`, `Server:` no longer reveals the Nginx
version, `curl /.env` returns `403`/`404` instead of `200`, and an
unsupported HTTP method returns `405`.

## Stage 6: DNS and TLS termination with Let's Encrypt

**Status:** Pending

Point your domain to EC2, obtain a real TLS certificate, and configure
the gateway to terminate HTTPS and redirect all HTTP traffic.

**Capstone work:** Add an A record for `s3nsh1-dev.online` pointing to
`3.7.136.55` in Hostinger DNS. Open port 443 in the EC2 security group.
Use Certbot (standalone or webroot) to obtain a Let's Encrypt
certificate. Configure the gateway's Nginx to listen on port 443 with
`ssl_certificate` and `ssl_certificate_key`. Add a port 80 server block
that returns `301` to the HTTPS URL. Generate Diffie-Hellman parameters
for forward secrecy. Verify with `curl -I https://s3nsh1-dev.online`.

**Stage assessment (MCQ.html):** Complete the Stage 6 assessment covering
DNS A records, ACME challenge flow, TLS termination placement,
`ssl_protocols` and `ssl_ciphers`, HTTP-to-HTTPS redirection, and
certificate renewal automation.

**Ready to continue when:** `https://s3nsh1-dev.online` serves the Todo
app with a valid certificate, `http://s3nsh1-dev.online` redirects to
HTTPS, and `certbot renew --dry-run` succeeds.

## Stage 7: Zero-downtime configuration reloads

**Status:** Pending

Learn how to update proxy rules, rotate certificates, and change rate
limits without restarting containers or dropping active connections.

**Capstone work:** Modify a gateway config value (e.g., rate limit
burst). Validate with `nginx -t` before applying. Reload the running
gateway with `docker compose exec gateway nginx -s reload`. Verify that
existing connections are not interrupted and the new config takes effect.
Add an `nginx -t` validation step to the CI pipeline so invalid configs
never reach EC2.

**Stage assessment (MCQ.html):** Complete the Stage 7 assessment covering
`nginx -t` validation, `nginx -s reload` signal handling, worker process
graceful shutdown, and CI-gated config validation.

**Ready to continue when:** You can change a rate limit, validate the
config, and reload the gateway without any container restart or
connection drop.

## Stage 8: Combined capstone — pipeline and proxy operations

**Status:** Pending

Treat the full system (CI/CD pipeline + reverse proxy + TLS) as one
operational unit. This stage combines the postponed CI/CD Stage 8
(rollback and pipeline operations) with a production proxy operations
drill.

**Capstone work:**
1. Push the 3-container production stack through the CI/CD pipeline and
   verify end-to-end HTTPS delivery.
2. Simulate a broken health check: temporarily break `/api/health`,
   push to `main`, observe the CI/CD auto-rollback restoring the
   previous healthy release.
3. Simulate a bad Nginx config: introduce a syntax error in the gateway
   config, verify `nginx -t` catches it in CI before deployment.
4. Verify the full security surface: HTTPS redirect, valid certificate,
   all security headers present, rate limiting active, gzip enabled.
5. Document the recovery playbook: which logs to check, how to identify
   which layer failed, and the manual rollback commands.

**Stage assessment (MCQ.html):** Complete the final capstone assessment
covering end-to-end deployment verification, multi-layer failure
diagnosis, rollback execution, TLS renewal operations, and the
production hardening checklist.

**Ready to finish when:** You can deploy through the pipeline, diagnose
which layer failed (CI, registry, SSH, container, or proxy), roll back
to a known-good SHA, and explain every security header the gateway sends.

## Security boundaries for this capstone

The gateway container handles TLS termination and is the only service
with host-published ports. Backend containers communicate over the
internal Docker Compose network and are not reachable from the internet.
The TLS certificate private key lives only on the EC2 host filesystem
and is bind-mounted into the gateway container as a read-only volume.
Rate limiting at the gateway protects the Express API from being
overwhelmed before requests reach application code. Security headers are
set at the gateway so they apply uniformly to all responses regardless
of which backend generated them.
