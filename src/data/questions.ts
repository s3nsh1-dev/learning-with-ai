import type { GlossaryItem, McqQuestion, StageMeta } from '../types';

export const MCQ_STORAGE_KEY = 'learning-ai:reverse-proxy:stage-02-04:mcq';

export const MCQ_GLOSSARY: GlossaryItem[] = [
  {
    term: 'ports vs. expose',
    definition: 'Host port binding (public/E2E) vs. Docker internal bridge visibility only.',
  },
  {
    term: 'service_healthy',
    definition: 'Compose wait condition blocking `gateway` start until dependencies pass healthchecks.',
  },
  {
    term: 'resolver 127.0.0.11',
    definition:
      'Tells Nginx to re-resolve Docker container IPs dynamically when paired with variables instead of caching DNS once at startup.',
  },
  {
    term: 'app.set("trust proxy", 1)',
    definition:
      'Configures Express to accept forwarded headers from 1 trusted reverse-proxy hop (`gateway`).',
  },
  {
    term: 'gzip_proxied any;',
    definition:
      'Required in reverse proxies so Nginx compresses payloads proxied from `client` and `server`.',
  },
  {
    term: 'no-cache vs. immutable',
    definition:
      'Unhashed `index.html` uses ETag revalidation (`no-cache`); content-hashed Vite assets cache safely for 1 year (`immutable`).',
  },
  {
    term: 'add_header inheritance',
    definition:
      'Declaring any `add_header` in a child `location` drops all parent `server {}` `add_header` directives.',
  },
];

export const MCQ_STAGES: StageMeta[] = [
  {
    key: 'Stage 2',
    chipLabel: 'STAGE 2',
    tone: 'proxy',
    title: 'Stage 2 · Dedicated Gateway Across Dev, Test & Prod (Q1–Q7)',
  },
  {
    key: 'Stage 3',
    chipLabel: 'STAGE 3',
    tone: 'static',
    title: 'Stage 3 · Upstreams, Identity, Logs, Timeouts & Error Pages (Q8–Q14)',
  },
  {
    key: 'Stage 4',
    chipLabel: 'STAGE 4',
    tone: 'api',
    title: 'Stage 4 · Compression (gzip_proxied) & Cache Split (Q15–Q20)',
  },
];

export const MCQ_QUESTIONS: McqQuestion[] = [
  {
    id: 'q1',
    stage: 'Stage 2',
    topic: 'Port Isolation',
    question:
      'After introducing `gateway` across all Compose files, which container(s) should define `ports:` vs. internal `expose:`?',
    options: [
      '`gateway` and `client` both define `ports:`; only `server` uses `expose:`.',
      'Only `gateway` binds host `ports:` (`3000:80` dev/test, `80:80` prod); `client` and `server` use `expose:` only.',
      'All three bind `ports:` on localhost so Docker healthchecks can inspect them.',
      'None use `ports:`; Docker Compose automatically exposes port 80 on EC2.',
    ],
    correct: 1,
    explanation:
      'Keeping host ports exclusively on gateway closes direct external access to client and Express on EC2.',
  },
  {
    id: 'q2',
    stage: 'Stage 2',
    topic: 'Compose Parity',
    question:
      'Why do `compose.yaml` and `test-compose.yaml` map `gateway` with `"3000:80"` instead of `"80:80"`?',
    options: [
      '`nginx:stable-alpine` cannot listen on port 80 inside development containers.',
      "Mapping `3000:80` matches `client/playwright.config.ts`'s `http://localhost:3000` URL while still routing traffic through `gateway` on port 80.",
      'Port 80 requires SSL certificates before Docker starts.',
      'Port 3000 bypasses Nginx directly into Express.',
    ],
    correct: 1,
    explanation:
      'Host 3000 → gateway:80 lets existing local dev URLs and Playwright tests exercise the real Nginx proxy without altering test config.',
  },
  {
    id: 'q3',
    stage: 'Stage 2',
    topic: 'Static Client',
    question:
      'When replacing `vite preview` in `client/Dockerfile` with `nginx:stable-alpine`, why should you still keep `server.proxy` inside `client/vite.config.ts`?',
    options: [
      'Nginx reads `client/vite.config.ts` at runtime to proxy `/api/`.',
      "Local non-Docker frontend dev (`pnpm dev`) still uses Vite's dev proxy, while production Docker drops Node completely.",
      'React Router crashes in production unless `vite.config.ts` is copied into `/usr/share/nginx/html`.',
      'Docker BuildKit deletes `/app/dist` unless Vite preview stays installed.',
    ],
    correct: 1,
    explanation:
      'Production client runs pure static Nginx (with try_files), while vite.config.ts stays purely for local pnpm dev DX.',
  },
  {
    id: 'q4',
    stage: 'Stage 2',
    topic: 'Dockerfile PID 1',
    question: 'What happens if `gateway/Dockerfile` runs `CMD ["nginx"]` without `-g "daemon off;"`?',
    options: [
      'Nginx forks into the background, PID 1 exits immediately, and Docker stops the container.',
      'Nginx serves only IPv6 requests.',
      'Docker refuses to push the image to GHCR.',
      'Nginx ignores `/etc/nginx/nginx.conf`.',
    ],
    correct: 0,
    explanation:
      'Docker expects PID 1 to remain in the foreground; daemon off keeps Nginx running inside the container.',
  },
  {
    id: 'q5',
    stage: 'Stage 2',
    topic: 'Startup Order',
    question:
      'Why does `gateway` declare `depends_on: client: { condition: service_healthy }` and `server: { condition: service_healthy }`?',
    options: [
      'Without `service_healthy`, `gateway` opens port 80 in ~0.1s before Express connects to Postgres, causing startup `502` failures.',
      'Without it, Docker refuses to assign DNS names on the bridge network.',
      'Without it, Nginx cannot read static HTML files from `client`.',
      'Compose requires `service_healthy` before `nginx -t` can pass.',
    ],
    correct: 0,
    explanation:
      'Waiting on service_healthy ensures both upstreams are ready before gateway opens port 80/3000 to browsers or Playwright.',
  },
  {
    id: 'q6',
    stage: 'Stage 2',
    topic: 'Alpine Healthcheck',
    question:
      'In `nginx:stable-alpine`, why should the `client` healthcheck probe `http://127.0.0.1/` instead of `http://localhost/`?',
    options: [
      'BusyBox `wget` blocks the word `localhost` for security.',
      '`localhost` can resolve to IPv6 `::1` inside Alpine and get refused if Nginx binds IPv4 `listen 80;`, stalling `gateway` startup.',
      '`127.0.0.1` forces HTTPS verification automatically.',
      '`localhost` routes through GitHub Actions DNS instead of the container.',
    ],
    correct: 1,
    explanation:
      'Using 127.0.0.1 avoids IPv6 ::1 vs IPv4 listen 80 mismatches in BusyBox wget inside Alpine containers.',
  },
  {
    id: 'q7',
    stage: 'Stage 2',
    topic: 'CI / GHCR',
    question:
      'Once `publish-images` in `.github/workflows/ci.yml` builds and pushes `-gateway` alongside `-client` and `-server`, how do Pull Requests verify `gateway` before merge?',
    options: [
      "They don't; `gateway` is only verified manually via SSH on EC2.",
      'The PR `test-e2e` job spins up `test-compose.yaml`, so Playwright runs real tests through the built `gateway` container.',
      '`docker/metadata-action` runs Playwright inside GHCR.',
      'EC2 pulls unmerged PR branches automatically.',
    ],
    correct: 1,
    explanation:
      'Keeping test-compose.yaml wired through gateway means every PR exercises the exact 3-container proxy stack in CI.',
  },
  {
    id: 'q8',
    stage: 'Stage 3',
    topic: 'Upstreams',
    question:
      'You define `upstream server_api { server server:5000 max_fails=3 fail_timeout=10s; }`. Where must this block live, and what does `max_fails=3` do?',
    options: [
      'Inside `server {}`; it blocks clients after 3 bad passwords.',
      'Inside `http {}`; it marks that backend instance temporarily unavailable for 10s after 3 failed health attempts.',
      'Inside `events {}`; it limits concurrent connections per worker to 3.',
      'Inside `location /api/`; it returns `429 Too Many Requests`.',
    ],
    correct: 1,
    explanation:
      'upstream blocks are http {} level definitions; max_fails / fail_timeout track backend failures when routing across replicas.',
  },
  {
    id: 'q9',
    stage: 'Stage 3',
    topic: 'DNS Caching Trap',
    question:
      'You run `docker compose up -d --no-deps --force-recreate server` while `gateway` stays running with a static `upstream server_api`. Why can `/api/todos` suddenly return `502`?',
    options: [
      'Express disables TCP ports when recreated individually.',
      'Nginx OSS resolved `server` once at boot; `gateway` keeps dialing the old container IP unless reloaded or using `resolver 127.0.0.11` with a variable.',
      'Docker deleted `gateway/nginx.conf` from the volume.',
      '`proxy_http_version 1.1` does not allow container restarts.',
    ],
    correct: 1,
    explanation:
      'Static upstream blocks cache DNS once at Nginx startup; variable proxy_pass + resolver 127.0.0.11 valid=10s refreshes dynamically.',
  },
  {
    id: 'q10',
    stage: 'Stage 3',
    topic: 'Express trust proxy',
    question:
      'Nginx sets `X-Forwarded-For` cleanly, yet Express `req.ip` in `server/src/index.ts` still logs `gateway`\'s bridge IP. Why shouldn\'t you fix it with `app.set("trust proxy", true)`?',
    options: [
      '`app.set("trust proxy", 1)` trusts only 1 hop (`gateway`), whereas `true` trusts arbitrary client-spoofed `X-Forwarded-For` headers.',
      '`trust proxy: true` throws a TypeScript compile error in Express.',
      '`trust proxy: 1` disables CORS on port 5000.',
      '`true` makes Express reject IPv4 addresses.',
    ],
    correct: 0,
    explanation:
      'Pinning trust proxy to hop count 1 reads the IP observed by your single Nginx gateway and prevents callers from spoofing X-Forwarded-For.',
  },
  {
    id: 'q11',
    stage: 'Stage 3',
    topic: 'Timing Logs',
    question:
      'Your custom gateway log records `rt=2.340 urt=0.012` (`$request_time=2.34s`, `$upstream_response_time=0.012s`). What does that prove?',
    options: [
      'PostgreSQL took 2.34 seconds to run the SQL query.',
      'Express responded in 12ms; the 2.3s delay happened between Nginx and a slow client network.',
      'Nginx failed to connect to `server:5000`.',
      'The Docker DNS lookup timed out.',
    ],
    correct: 1,
    explanation:
      '$upstream_response_time tracks Express latency cleanly (12ms here), separating slow backend queries from slow client transfers.',
  },
  {
    id: 'q12',
    stage: 'Stage 3',
    topic: 'Proxy Timeouts',
    question:
      'A buggy endpoint in Express hangs for 20 seconds without closing the connection, and `gateway` has `proxy_connect_timeout 3s; proxy_read_timeout 15s;`. What happens?',
    options: [
      'Nginx waits 3 seconds, closes the TCP socket, and returns `502`.',
      'Nginx connects quickly, waits 15s for Express to send response data, and returns `504 Gateway Timeout`.',
      'Nginx retries indefinitely because `proxy_read_timeout` only caps static files.',
      'Docker kills the Express container after 15s.',
    ],
    correct: 1,
    explanation:
      'proxy_read_timeout caps time waiting for the backend to return response bytes; hitting 15s produces 504 Gateway Timeout.',
  },
  {
    id: 'q13',
    stage: 'Stage 3',
    topic: 'Proxy Buffering',
    question:
      'How does keeping `proxy_buffering on;` (with `proxy_buffers`) inside `location /api/` protect Express under slow mobile clients?',
    options: [
      'It blocks mobile browsers on 3G networks from accessing `/api/`.',
      "Nginx reads Express's full JSON payload quickly into memory so Node frees the backend socket immediately while Nginx streams slowly to the client.",
      'It minifies Express TypeScript code before transmission.',
      'It is only required when serving SSE streaming events.',
    ],
    correct: 1,
    explanation:
      'Buffering decouples backend socket duration from slow downstream client links (you only switch buffering off for real-time SSE streams).',
  },
  {
    id: 'q14',
    stage: 'Stage 3',
    topic: 'Error Pages',
    question:
      'You set `proxy_intercept_errors on;` alongside `error_page 502 503 /502.html;` (and NOT 400/404). What happens when Express returns `404 { "error": "Todo not found" }` vs. when `server` is stopped?',
    options: [
      'Both `404` and `502` are replaced with `/502.html`.',
      "Express's JSON `404` passes through untouched; when `server` is down, Nginx intercepts the `502` and serves your branded static `/502.html`.",
      '`location = /502.html { internal; }` causes a `404` redirect loop back to React.',
      '`proxy_intercept_errors` exposes internal Docker container IPs in the HTML footer.',
    ],
    correct: 1,
    explanation:
      'Listing only 502/503/504 in error_page preserves legitimate API 4xx JSON while replacing dead-upstream crashes cleanly.',
  },
  {
    id: 'q15',
    stage: 'Stage 4',
    topic: 'gzip_proxied',
    question:
      'You set `gzip on;` and `gzip_types application/json application/javascript;` inside `gateway/nginx.conf`, yet `curl -H "Accept-Encoding: gzip" -I /api/todos` (20 KB JSON) returns NO `Content-Encoding: gzip` header. What directive is missing?',
    options: [
      '`gzip_static on;` because JSON files are compiled by Vite.',
      '`gzip_proxied any;` — without it, Nginx skips compressing responses received via `proxy_pass`.',
      '`gzip_disable "curl";`',
      '`sendfile off;` inside `http {}`.',
    ],
    correct: 1,
    explanation:
      'Because gateway proxies responses from client:80 and server:5000 rather than reading disk files directly, gzip_proxied any; is required to compress them.',
  },
  {
    id: 'q16',
    stage: 'Stage 4',
    topic: 'gzip Thresholds',
    question:
      'Why should `gateway` set `gzip_min_length 1024;` and `gzip_vary on;` alongside `gzip on;`?',
    options: [
      'To compress tiny `/api/health` pings twice and hide the `Vary` header.',
      'Tiny responses (< 1 KB) expand or waste CPU if compressed, while `Vary: Accept-Encoding` warns downstream caches not to mix gzipped and plain bodies.',
      '`gzip_min_length 1024;` rejects POST payloads larger than 1 KB.',
      '`gzip_vary on;` forces all browsers to disable caching.',
    ],
    correct: 1,
    explanation:
      'Skipping sub-1KB payloads avoids counterproductive gzip header overhead, and Vary: Accept-Encoding prevents shared proxy cache poisoning.',
  },
  {
    id: 'q17',
    stage: 'Stage 4',
    topic: 'Vite Cache Split',
    question:
      'You deploy a new React build to EC2 where Vite renamed `/assets/index-A1B2.js` to `/assets/index-Z9Y8.js`. What breaks if you accidentally gave `index.html` `Cache-Control: public, max-age=31536000, immutable`?',
    options: [
      'Express fails PostgreSQL migrations on boot.',
      'Returning browsers load stale cached `index.html` pointing at deleted `index-A1B2.js` and hit 404/broken screens.',
      'Vite strips content hashes out of JS chunks automatically.',
      'Nginx refuses to start because HTML cannot use `max-age`.',
    ],
    correct: 1,
    explanation:
      'index.html has an unhashed fixed URL, so it must use Cache-Control: no-cache (ETag check) so browsers immediately discover new /assets/ hashes.',
  },
  {
    id: 'q18',
    stage: 'Stage 4',
    topic: 'no-cache Semantics',
    question:
      'What is the real difference between setting `Cache-Control: no-cache` on `index.html` vs. `Cache-Control: no-store` on `/api/todos`?',
    options: [
      '`no-cache` forbids storing anything anywhere; `no-store` caches for 1 hour.',
      '`no-cache` stores HTML and does a quick ETag/`304` revalidation on revisit, whereas `no-store` prevents writing sensitive JSON to disk at all.',
      'Both behave identically in every browser.',
      '`no-store` enables `immutable` caching for API POST requests.',
    ],
    correct: 1,
    explanation:
      "no-cache means 'revalidate before trusting cached HTML (fast 304 when unchanged)'; no-store keeps private API data off disk caches entirely.",
  },
  {
    id: 'q19',
    stage: 'Stage 4',
    topic: 'add_header Trap',
    question:
      'Inside `server {}` you configure `add_header X-Content-Type-Options "nosniff" always;`, and inside `location ^~ /assets/` you add `add_header Cache-Control "public, max-age=31536000, immutable";`. What headers appear on `GET /assets/app.js`?',
    options: [
      'Both `Cache-Control` and `X-Content-Type-Options: nosniff`.',
      'Only `Cache-Control` — declaring any `add_header` in a child `location` drops all parent `server {}` `add_header` rules!',
      'Neither header appears because Nginx errors on duplicates.',
      'Only `X-Content-Type-Options` appears because `server {}` wins.',
    ],
    correct: 1,
    explanation:
      'Nginx add_header directives replace parent blocks rather than merging; shared security headers must be re-included inside any location defining Cache-Control.',
  },
  {
    id: 'q20',
    stage: 'Stage 4',
    topic: 'Asset Match & curl',
    question:
      'Why define `location ^~ /assets/` instead of plain `location /assets/`, and how do you confirm Stage 4 compression works on wire responses?',
    options: [
      '`^~` stops later regex blocks from overriding `/assets/` caching; verify with `curl -H "Accept-Encoding: gzip" -I` checking `Content-Encoding: gzip` and `Cache-Control`.',
      '`^~` enables HTTP/3 QUIC compression on port 3000.',
      '`curl -I` automatically decompresses and hides `Content-Encoding` unless passed `--raw`.',
      'Plain `location /assets/` forces `Cache-Control: no-store`.',
    ],
    correct: 0,
    explanation:
      "^~ protects static cache behavior from regex interference (such as Stage 5 rules), and curl -H 'Accept-Encoding: gzip' -I verifies exact wire headers.",
  },
];
