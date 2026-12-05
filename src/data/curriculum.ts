import type { LessonConfig } from '../types';

export const CURRICULUM_LESSON: LessonConfig = {
  storageKey: 'learning-ai:reverse-proxy:stage-02-04',
  sidebarStorageKey: 'learning_sidebar_collapsed',
  documentTitle: 'Stages 2–4: Gateway, Upstreams, Compression & Asset Caching',
  sidebarTitle: 'Gateway → Observable Edge → Compression & Caching',
  sidebarProgressLabel: 'PROGRESS',
  sidebarToggleText: 'Topics',
  navAriaLabel: 'Stages 2, 3 and 4 Topics',
  completeLabelPending: 'Mark Topic Complete',
  completeLabelDone: 'Completed ✓',
  nextButtonLabel: 'Next Topic',
  heroTitle: 'Stages 2–4: Gateway Container → Defense & Logging → Compression & Caching',
  heroLead:
    'Topics **1–5** split `gateway` across dev/test/prod; Topics **6–10** harden upstreams, Express `trust proxy`, timing logs, and error pages; Topics **11–14** shrink bandwidth with `gzip_proxied any` and prevent broken deploys with Vite cache splitting.',
  glossaryTitle: 'Stages 2–4 Plain-English Glossary',
  glossary: [
    {
      term: 'ports vs. expose',
      definition:
        '`ports: "80:80"` opens a door to the host/internet; `expose: "80"` marks an internal port reachable only on Docker\'s bridge network.',
    },
    {
      term: 'depends_on: service_healthy',
      definition:
        'Compose rule forcing `gateway` to wait until backends pass their healthchecks before opening port 80.',
    },
    {
      term: '127.0.0.1 vs localhost (Alpine)',
      definition:
        'Inside `nginx:stable-alpine`, BusyBox `wget http://localhost/` can try IPv6 `::1` and fail against IPv4 Nginx; `127.0.0.1` avoids that race.',
    },
    {
      term: 'upstream {} + static DNS',
      definition:
        'Named backend pool in `http {}`; Nginx OSS caches its IP once at boot unless paired with `resolver 127.0.0.11` + a variable.',
    },
    {
      term: 'trust proxy',
      definition:
        'Express setting (`app.set("trust proxy", 1)`) so `req.ip` reads `X-Forwarded-For` from Nginx instead of the gateway container IP.',
    },
    {
      term: 'proxy_buffering & intercept_errors',
      definition:
        'Frees Express sockets from slow mobile clients and substitutes branded HTML pages for `502`/`504` failures.',
    },
    {
      term: 'gzip_proxied any;',
      definition:
        'Required in reverse proxies so Nginx compresses responses arriving via `proxy_pass` (otherwise Nginx skips compression for proxied traffic).',
    },
    {
      term: 'immutable vs. no-cache',
      definition:
        'Content-hashed Vite files (`/assets/app-xyz.js`) cache for 1 year safely; unhashed `index.html` revalidates on each visit via ETag.',
    },
    {
      term: 'add_header inheritance drop',
      definition:
        'Any `add_header` inside a `location {}` clears *all* parent `server {}` / `http {}` `add_header` rules unless repeated.',
    },
  ],
  topics: [
    {
      id: 't1-3container-split',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '01 / Target Topology',
      navTitle: '1. The 3-Container Topology & Port Isolation',
      heading: 'Split the Front Door From Internal Containers (3 Steps)',
      goal: 'Turn the temporary 2-container `vite preview` hack into an isolated 3-container edge before writing any config.',
      steps: [
        {
          stepNumber: 1,
          title: 'Move Edge Ownership: What Leaves `client` and Enters `gateway`',
          target: 'Architecture Diff',
          why: "Only the building's **front lobby** (`gateway`) gets street doors. Your static UI room (`client`) and Express kitchen (`server`) move behind internal hallway doors so they only accept traffic from `gateway`.",
          blocks: [
            {
              kind: 'diff',
              before: {
                label: 'Before · Stage 1 (Coupled Frontend)',
                items: [
                  '**Public port:** `client` binds `80:3000` directly on EC2.',
                  '**Runtime inside `client`:** Heavy Node 24 + `vite preview`.',
                  '**API proxy:** Mixed inside `client/vite.config.ts`.',
                  '**Edit cost:** Changing headers/timeouts rebuilds the whole React image.',
                ],
              },
              after: {
                label: 'After · Stage 2 (3-Container Split)',
                items: [
                  '**`gateway`:** Owns host port `80`/`3000`, routing `/api/` + `/`.',
                  '**`client`:** Tiny static `nginx:stable-alpine` on internal `expose: 80`.',
                  '**`server`:** Isolated Express API on internal `expose: 5000`.',
                  '**Edit cost:** Proxy/TLS changes rebuild only `gateway` in ~0.4s.',
                ],
              },
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Lock the Host Port Contract Across Environments',
          target: 'Port Matrix',
          why: 'Keeping port `3000` on the host in dev/test guarantees Playwright (`client/playwright.config.ts`) hits the real `gateway` Nginx container with zero test URL changes.',
          blocks: [
            {
              kind: 'table',
              id: 't1-table-cap',
              caption: 'Port & Reachability Contract After Introducing gateway',
              headers: [
                'Service',
                'Dev / Test Host',
                'Prod Host (EC2)',
                'Container Port',
                'Who Can Connect?',
              ],
              rows: [
                {
                  rowHeader: '`gateway`',
                  cells: [
                    '`3000:80`',
                    '`80:80`',
                    '`listen 80;`',
                    'Browser, Playwright E2E, EC2 curl',
                  ],
                },
                {
                  rowHeader: '`client`',
                  cells: ['**None**', '**None**', '`expose: ["80"]`', 'Only `gateway` on Docker bridge'],
                },
                {
                  rowHeader: '`server`',
                  cells: ['**None**', '**None**', '`expose: ["5000"]`', 'Only `gateway` on Docker bridge'],
                },
                {
                  rowHeader: '`db`',
                  cells: [
                    '**None** (prod/test)',
                    '**None**',
                    '`expose: ["5432"]`',
                    'Only `server` on Docker bridge',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Verify the Private Bridge Boundary (Spatial Flow)',
          target: 'Network Isolation',
          why: "Toggle modes below to inspect how Docker's bridge firewall rejects direct scans to port `5000` once `ports:` exists only on `gateway`.",
          blocks: [{ kind: 'diagram', diagramId: 't1-topology' }],
        },
      ],
    },
    {
      id: 't2-gateway-files',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '02 / Build gateway/',
      navTitle: '2. Writing gateway/nginx.conf & Dockerfile',
      heading: 'Create `gateway/nginx.conf` and `gateway/Dockerfile` (4 Steps)',
      goal: 'Create a new `gateway/` folder at the root of `docker-beginner-simulation` and assemble the proxy layer piece by piece.',
      steps: [
        {
          stepNumber: 1,
          title: 'Own the Full Config Structure Instead of `conf.d/`',
          target: 'gateway/nginx.conf',
          why: 'Overwriting `/etc/nginx/nginx.conf` directly gives you complete control over worker connections, MIME types, and `server` blocks with zero surprise defaults left over from the base image.',
          blocks: [
            {
              kind: 'pipeline',
              nodes: [
                {
                  eyebrow: '1. Top Block',
                  title: '`events {}`',
                  description: '`worker_connections 1024;` sets open socket capacity per worker process.',
                  tone: 'neutral',
                },
                {
                  eyebrow: '2. HTTP Engine',
                  title: '`http {}`',
                  description: 'Loads `mime.types` and enables zero-copy `sendfile on;`.',
                  tone: 'edge',
                },
                {
                  eyebrow: '3. Listener',
                  title: '`server { listen 80; }`',
                  description:
                    'Accepts all container port `80` traffic (`server_name _;`) and dispatches by URL path.',
                  tone: 'api',
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Wire `/api/` and `/` Routing & Trace Every Request Path',
          target: 'Location Precedence + Switchboard',
          why: 'Longest prefix matching sends `/api/*` to Express (no trailing slash on `proxy_pass http://server:5000` so `/api/` is preserved!), while UI routes fall through to `http://client:80`.',
          blocks: [
            {
              kind: 'table',
              id: 't2-uri-cap',
              caption: 'URL Decision & Trailing-Slash Effect',
              headers: ['Browser Request', 'Matched Rule', 'Upstream Target Receives'],
              rows: [
                {
                  rowHeader: '`GET /api/todos`',
                  cells: ['`/api/` (5 chars > 1)', '`server:5000/api/todos` ✓'],
                },
                {
                  rowHeader: '`GET /todos/42`',
                  cells: ['`/` (fallback)', '`client:80/todos/42` → SPA'],
                },
                {
                  rowHeader: '`GET /assets/app.js`',
                  cells: ['`/` (fallback)', '`client:80/assets/app.js` ✓'],
                },
                {
                  rowHeader: '*Trap:* `http://server:5000/;`',
                  cells: ['Trailing `/` added', '`server:5000/todos` (404! ✗)'],
                },
              ],
            },
            { kind: 'diagram', diagramId: 't2-switchboard' },
          ],
        },
        {
          stepNumber: 3,
          title: 'Preserve Caller Identity Headers & Save Complete `gateway/nginx.conf`',
          target: 'Header Table + File',
          why: "Without explicit forwarding headers, Express only sees `gateway`'s private container IP instead of the real browser's domain, IP, and scheme.",
          blocks: [
            {
              kind: 'table',
              id: 't2-hdr-cap',
              caption: 'Proxy Headers Injected Before Forwarding',
              headers: ['Header', 'Value', 'Purpose'],
              rows: [
                {
                  rowHeader: '`Host`',
                  cells: ['`$host`', 'Original domain (`s3nsh1-dev.online`)'],
                },
                {
                  rowHeader: '`X-Real-IP`',
                  cells: ['`$remote_addr`', 'Real browser IP connecting to gateway'],
                },
                {
                  rowHeader: '`X-Forwarded-For`',
                  cells: ['`$proxy_add_x_forwarded_for`', 'Appends client IP to proxy chain'],
                },
                {
                  rowHeader: '`X-Forwarded-Proto`',
                  cells: ['`$scheme`', 'Preserves whether caller used `http` or `https`'],
                },
              ],
            },
            {
              kind: 'code',
              filename: 'gateway/nginx.conf',
              language: 'nginx',
              code: `events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    sendfile      on;

    server {
        listen 80;
        server_name _;

        location /api/ {
            proxy_pass http://server:5000;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        location / {
            proxy_pass http://client:80;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}`,
            },
          ],
        },
        {
          stepNumber: 4,
          title: 'Package `gateway/Dockerfile` with `daemon off;`',
          target: 'gateway/Dockerfile',
          why: 'Docker tracks PID 1. Normally Nginx forks to the background and exits its starter command—which tricks Docker into thinking the container crashed unless you pass `daemon off;`.',
          blocks: [
            {
              kind: 'grid',
              items: [
                {
                  kind: 'diff',
                  before: {
                    label: 'Default Nginx Startup',
                    items: [
                      'Starts worker in background.',
                      'PID 1 starter exits immediately.',
                      'Docker sees exit code 0 → **container stops!**',
                    ],
                  },
                  after: {
                    label: 'With `-g "daemon off;"`',
                    items: [
                      'Nginx stays attached to PID 1.',
                      'Logs stream straight to `docker logs`.',
                      'Container stays **Up & serving port 80 ✓**',
                    ],
                  },
                },
                {
                  kind: 'code',
                  filename: 'gateway/Dockerfile',
                  language: 'dockerfile',
                  code: `FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 't3-client-static',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '03 / Decouple Frontend',
      navTitle: '3. Simplifying client/ to Pure Static Nginx',
      heading: 'Replace `vite preview` With Pure Static Nginx in `client/` (3 Steps)',
      goal: 'Now that `gateway` owns API proxying and host ports, strip Node.js out of the production `client` image.',
      steps: [
        {
          stepNumber: 1,
          title: 'Measure the Runtime Gain: Node + `vite preview` vs. Alpine Nginx',
          target: 'Runtime Footprint Chart',
          why: 'Shipping Node 24 just to serve built HTML/JS/CSS wastes container weight and restarts your frontend whenever you edit an API proxy rule.',
          blocks: [{ kind: 'diagram', diagramId: 't3-footprint' }],
        },
        {
          stepNumber: 2,
          title: 'Create `client/nginx.conf` for Pure Static SPA Delivery',
          target: 'client/nginx.conf',
          why: "`gateway` already intercepted `/api/*` before anything reaches `client`, so `client/nginx.conf` only needs a 9-line `try_files` rule to serve real bundles or fall back to React's `index.html`.",
          blocks: [
            {
              kind: 'grid',
              items: [
                {
                  kind: 'pipeline',
                  nodes: [
                    {
                      eyebrow: 'Case 1 · Asset File',
                      title: '`/assets/index.js`',
                      description:
                        '`$uri` matches file on disk → serves static JS/CSS immediately.',
                      tone: 'static',
                    },
                    {
                      eyebrow: 'Case 2 · React Route',
                      title: '`/todos/42`',
                      description:
                        'Not a file/folder → falls back to `/index.html` so React Router renders.',
                      tone: 'api',
                    },
                  ],
                },
                {
                  kind: 'code',
                  filename: 'client/nginx.conf (→ /etc/nginx/conf.d/default.conf)',
                  language: 'nginx',
                  code: `server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}`,
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Swap `client/Dockerfile` Stage 2 & Keep Local `vite.config.ts` DX',
          target: 'client/Dockerfile',
          why: "Keep Stage 1's `pnpm run build` intact, replace Stage 2 with `nginx:stable-alpine` copying `/app/dist`, and leave `client/vite.config.ts`'s `server.proxy` untouched so local `pnpm dev` still works outside Docker.",
          blocks: [
            {
              kind: 'table',
              id: 't3-diff-cap',
              caption: 'What Changes in client/Dockerfile Stage 2',
              headers: ['Layer / Setting', 'Old Image', 'New Static Image'],
              rows: [
                {
                  rowHeader: 'Base Image',
                  cells: ['`node:24-bookworm-slim`', '`nginx:stable-alpine`'],
                },
                {
                  rowHeader: 'Packages',
                  cells: ['`pnpm install --prod` + Vite', 'Zero npm packages needed'],
                },
                {
                  rowHeader: 'Files Copied',
                  cells: ['`package.json`, `vite.config.ts`, `dist`', '`nginx.conf` + `/app/dist/`'],
                },
                {
                  rowHeader: 'Exposed Port',
                  cells: ['`3000` (with host mapping)', '`80` (internal bridge only)'],
                },
              ],
            },
            {
              kind: 'code',
              filename: 'client/Dockerfile (Updated Stage 2)',
              language: 'dockerfile',
              code: `# Stage 1 builds /app/dist with pnpm run build (unchanged)

# Stage 2: Pure static Nginx host (no Node, no vite preview!)
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=client-build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`,
            },
          ],
        },
      ],
    },
    {
      id: 't4-compose-parity',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '04 / Compose Parity',
      navTitle: '4. Syncing All 3 Compose Files & Healthchecks',
      heading: 'Wire `compose.yaml`, `test-compose.yaml` & `prod-compose.yaml` (3 Steps)',
      goal: 'Keep local dev, CI Playwright tests, and EC2 production aligned so bugs in edge routing fail locally first.',
      steps: [
        {
          stepNumber: 1,
          title: 'Sync Service Configs Across All 3 Compose Files',
          target: 'Environment Matrix',
          why: 'Each Compose file adds the same `gateway` service and strips host `ports:` from `client`/`server`, differing only in build-vs-GHCR image source and host port (`3000:80` vs `80:80`).',
          blocks: [
            {
              kind: 'table',
              id: 't4-parity-cap',
              caption: 'Compose File Parity Reference',
              headers: [
                'Setting',
                '`compose.yaml` (Local)',
                '`test-compose.yaml` (E2E)',
                '`prod-compose.yaml` (Prod)',
              ],
              rows: [
                {
                  rowHeader: '`gateway` source',
                  cells: [
                    '`build: ./gateway`',
                    '`build: ./gateway`',
                    '`ghcr.io/...-gateway:${IMAGE_TAG}`',
                  ],
                },
                {
                  rowHeader: '`gateway` host port',
                  cells: ['`"3000:80"`', '`"3000:80"`', '`"80:80"`'],
                },
                {
                  rowHeader: '`client` ports',
                  cells: ['`expose: ["80"]` only', '`expose: ["80"]` only', '`expose: ["80"]` only'],
                },
                {
                  rowHeader: '`server` ports',
                  cells: [
                    '`expose: ["5000"]` only',
                    '`expose: ["5000"]` only',
                    '`expose: ["5000"]` only',
                  ],
                },
                {
                  rowHeader: '`gateway` waits on',
                  cells: [
                    '`client` + `server` healthy',
                    '`client` + `server` healthy',
                    '`client` + `server` healthy',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Eliminate the `502` Startup Race With `service_healthy`',
          target: 'Boot Timing Graph',
          why: 'Nginx starts in ~0.1s while Express spends ~2s connecting to PostgreSQL. Toggle below to see how `condition: service_healthy` removes the premature `502 Bad Gateway` window.',
          blocks: [{ kind: 'diagram', diagramId: 't4-boot-timeline' }],
        },
        {
          stepNumber: 3,
          title: 'Add the IPv4-Safe `client` Healthcheck (`127.0.0.1`)',
          target: 'prod-compose.yaml',
          why: 'Inside Alpine Linux, BusyBox `wget http://localhost/` can resolve to IPv6 `::1` and fail if Nginx binds IPv4 `listen 80;`. Pinning `127.0.0.1` forces IPv4 cleanly.',
          blocks: [
            {
              kind: 'diff',
              before: {
                label: 'Avoid in Alpine Healthcheck',
                items: [
                  '`wget -qO- http://localhost/`',
                  'May try IPv6 `[::1]:80` first.',
                  'Marks `client` **unhealthy** → stalls `gateway` forever!',
                ],
              },
              after: {
                label: 'Safe IPv4 Probe',
                items: [
                  '`wget -qO- http://127.0.0.1/`',
                  'Hits IPv4 loopback directly.',
                  'Passes reliably → **unlocks `gateway` ✓**',
                ],
              },
            },
            {
              kind: 'code',
              filename: 'prod-compose.yaml (gateway + client healthcheck)',
              language: 'yaml',
              code: `services:
  gateway:
    image: ghcr.io/\${IMAGE_REPO:-s3nsh1-dev/docker-beginner-simulation}-gateway:\${IMAGE_TAG:-latest}
    init: true
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      client: { condition: service_healthy }
      server: { condition: service_healthy }

  client:
    image: ghcr.io/\${IMAGE_REPO:-s3nsh1-dev/docker-beginner-simulation}-client:\${IMAGE_TAG:-latest}
    expose: ["80"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1/"]
      interval: 10s
      timeout: 3s
      retries: 3`,
            },
          ],
        },
      ],
    },
    {
      id: 't5-ci-ghcr-verify',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '05 / CI & Verify',
      navTitle: '5. Publishing -gateway in ci.yml & Verification',
      heading: 'Publish `-gateway` in `.github/workflows/ci.yml` & Verify Locally (3 Steps)',
      goal: 'Add the third image to GHCR in CI, then validate every container and route locally before merging.',
      steps: [
        {
          stepNumber: 1,
          title: 'See Where `-gateway` Hooks Into Your CI/CD Pipeline',
          target: 'Workflow Flow',
          why: 'Your `test-e2e` job already uses `test-compose.yaml`, so PRs immediately test the new gateway. On merge to `main`, `publish-images` needs the third build step so `deploy` can pull `-gateway` on EC2.',
          blocks: [{ kind: 'diagram', diagramId: 't5-cicd-flow' }],
        },
        {
          stepNumber: 2,
          title: 'Add the `-gateway` Build & Push Steps to `publish-images`',
          target: '.github/workflows/ci.yml',
          why: 'Mirror your existing `-client` and `-server` metadata/push steps with `context: ./gateway`. Notice your EC2 `deploy` job pulls images from `prod-compose.yaml` without needing any extra script change.',
          blocks: [
            {
              kind: 'code',
              filename: '.github/workflows/ci.yml (Add inside publish-images)',
              language: 'yaml',
              code: `      - name: Extract metadata for gateway image
        id: meta-gateway
        uses: docker/metadata-action@v6
        with:
          images: ghcr.io/\${{ github.repository }}-gateway
          tags: |
            type=sha,prefix=sha-,format=short

      - name: Build and push gateway image
        uses: docker/build-push-action@v7
        with:
          context: ./gateway
          push: true
          tags: \${{ steps.meta-gateway.outputs.tags }}
          labels: \${{ steps.meta-gateway.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max`,
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Run the Local Verification Pipeline in Order',
          target: 'Verification Sequence',
          why: 'Confirm Compose syntax, static/API routes through `gateway`, and Playwright end-to-end tests in order before calling Stage 2 done.',
          blocks: [
            {
              kind: 'pipeline',
              nodes: [
                {
                  eyebrow: 'Check 1 · Config',
                  title: '`compose config`',
                  description: 'Verify only `gateway` lists host `published:` ports.',
                  tone: 'neutral',
                },
                {
                  eyebrow: 'Check 2 · Boot Stack',
                  title: '`up -d --build`',
                  description: 'Builds `gateway` + static `client` + `server`.',
                  tone: 'edge',
                },
                {
                  eyebrow: 'Check 3 · Probe Routes',
                  title: '`curl :3000/` & `/api/health`',
                  description: 'Confirm 200 HTML from static Nginx and JSON from Express.',
                  tone: 'static',
                },
                {
                  eyebrow: 'Check 4 · E2E',
                  title: '`pnpm test:e2e`',
                  description: 'Full Todo browser flow runs end-to-end through `gateway` ✓',
                  tone: 'api',
                },
              ],
            },
            {
              kind: 'code',
              filename: 'Stage 2 verification commands',
              language: 'bash',
              code: `# 1. Validate Compose files & verify only gateway binds host ports
docker compose -f prod-compose.yaml config

# 2. Boot local 3-container dev stack via gateway (:3000)
docker compose -f compose.yaml up -d --build
curl -I http://localhost:3000/
curl http://localhost:3000/api/health

# 3. Run full Playwright E2E suite through gateway
pnpm test:e2e`,
            },
            {
              kind: 'callout',
              severity: 'success',
              title: 'Stage 2 Ready-Check → Next: Stage 3',
              body: 'Once `compose.yaml` serves your Todo app on `:3000` through `gateway`, `pnpm test:e2e` passes, and only `gateway` has `ports:`, continue straight into **Topic 6 (Stage 3)** or test both stages in [MCQ](/mcq)!',
            },
          ],
        },
      ],
    },
    {
      id: 't6-upstreams-dns',
      stage: 'Stage 3 · Observable & Defensive Proxy',
      eyebrow: 'Stage 3 · 06 / Upstream Pools',
      navTitle: '6. Upstream Blocks & DNS Caching Trap',
      heading: 'Named `upstream {}` Pools & the Docker DNS Caching Trap (3 Steps)',
      goal: 'Move raw backend hostnames into reusable `upstream` pools inside `http {}`—and prevent `502` errors when Express restarts.',
      steps: [
        {
          stepNumber: 1,
          title: 'Swap Inline Hostnames for Named `upstream {}` Speed-Dial Groups',
          target: 'http {} Context',
          why: 'Think of an `upstream` block like a labeled speed-dial group in your lobby: your `location` block dials `http://server_api` by role instead of hardcoding single server addresses everywhere, unlocking load balancing and failure retries cleanly.',
          blocks: [
            {
              kind: 'diff',
              before: {
                label: 'Before · Stage 2 (Inline Target)',
                items: [
                  '`proxy_pass http://server:5000;` repeated inside every API `location`.',
                  'Zero retry health rules (`max_fails` / `fail_timeout`).',
                  'Cannot pool multiple Express replicas with `least_conn;`.',
                ],
              },
              after: {
                label: 'After · Stage 3 (`upstream` Pool)',
                items: [
                  '`upstream server_api {}` defined once inside `http {}`.',
                  'Supports `least_conn;` + `max_fails=3 fail_timeout=10s;`.',
                  '`location /api/` simply calls `proxy_pass http://server_api;`.',
                ],
              },
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Spot the Nginx OSS Static DNS Cache Trap When `server` Recreates',
          target: 'Interactive DNS State Flow',
          why: "Nginx OSS resolves `server` in a static `upstream {}` only **once when Nginx boots**. If Docker recreates `server` (`172.18.0.4` → `172.18.0.7`) without reloading Nginx, static upstreams keep dialing the dead IP until you add Docker's dynamic DNS (`resolver 127.0.0.11`) + a variable!",
          blocks: [{ kind: 'diagram', diagramId: 't6-dns-cache' }],
        },
        {
          stepNumber: 3,
          title: 'Choose Between Static `upstream {}` and Dynamic `resolver` in `gateway/nginx.conf`',
          target: 'Matrix + Config',
          why: 'Use named `upstream` blocks for clear multi-server pooling, or use `resolver 127.0.0.11 valid=10s;` + a variable (`set $api_upstream http://server:5000;`) when containers restart independently. Beware the variable URI quirk: variables require passing `$request_uri` explicitly if you write any path!',
          blocks: [
            {
              kind: 'table',
              id: 't6-mat-cap',
              caption: 'Upstream Resolution Strategies in Docker Compose',
              headers: ['Pattern', 'DNS Refresh', 'Pool Features', 'Best Used When'],
              rows: [
                {
                  rowHeader: '`upstream server_api { server server:5000; }`',
                  cells: [
                    'Boot / `nginx -s reload` only',
                    '`least_conn;`, `max_fails`, `keepalive` ✓',
                    'All containers roll out cleanly or reload via CI/Compose',
                  ],
                },
                {
                  rowHeader: '`resolver 127.0.0.11 valid=10s;` + `set $api ...`',
                  cells: [
                    'Every `10s` automatically ✓',
                    'Single service DNS hostname (no multi-server block)',
                    '`server` / `client` recreate without reloading `gateway`',
                  ],
                },
              ],
            },
            {
              kind: 'code',
              filename: 'gateway/nginx.conf (http {} upstream blocks + dynamic resolver option)',
              language: 'nginx',
              code: `http {
    # Option A: Named upstream pool (reload gateway if server IP changes)
    upstream server_api {
        server server:5000 max_fails=3 fail_timeout=10s;
    }
    upstream client_spa {
        server client:80 max_fails=3 fail_timeout=10s;
    }

    # Option B (dynamic Compose DNS inside server {}):
    # resolver 127.0.0.11 valid=10s ipv6=off;
    # set $api_target "http://server:5000";
    # proxy_pass $api_target$request_uri;
}`,
            },
          ],
        },
      ],
    },
    {
      id: 't7-identity-trust-proxy',
      stage: 'Stage 3 · Observable & Defensive Proxy',
      eyebrow: 'Stage 3 · 07 / Forwarded Identity',
      navTitle: '7. Caller Identity & Express trust proxy',
      heading: 'Forward Real Caller Identity & Configure `trust proxy` in Express (3 Steps)',
      goal: 'Setting headers in Nginx is only half the handshake—Express ignores them unless you trust the 1 reverse-proxy hop in `server/src/index.ts`.',
      steps: [
        {
          stepNumber: 1,
          title: "See Why Express Logs Gateway's Internal IP Without `trust proxy`",
          target: 'Envelope Analogy',
          why: 'Your front desk (`gateway`) stamps a sticky note (`X-Forwarded-For: 203.0.113.42`) on the request envelope before handing it to Express. By default, Express refuses to trust sticky notes (any browser can forge HTTP headers!) until you tell Express how many trusted proxy hops sit in front of it.',
          blocks: [
            {
              kind: 'diff',
              before: {
                label: 'Without `trust proxy` (Default Express)',
                items: [
                  '`req.ip` → `"::ffff:172.18.0.2"` (Nginx container IP!).',
                  '`req.protocol` → always `"http"` even after TLS!',
                  'Every user looks like the same IP to Express logs/limiters.',
                ],
              },
              after: {
                label: 'With `app.set("trust proxy", 1)`',
                items: [
                  'Express peels back **1** hop (`gateway`) and stops.',
                  '`req.ip` → `"203.0.113.42"` (real browser IP ✓).',
                  '`req.protocol` → reads `X-Forwarded-Proto` cleanly.',
                ],
              },
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Never Use `trust proxy: true` — Compare Hop Counts',
          target: 'Spoofing Security Matrix',
          why: 'Setting `app.set("trust proxy", true)` tells Express to blindly trust *every* IP a client puts inside `X-Forwarded-For`, letting attackers spoof any fake IP! Pinning `1` matches your exact topology: Browser → 1 `gateway` container → Express.',
          blocks: [
            {
              kind: 'table',
              id: 't7-tp-cap',
              caption: 'Express trust proxy Settings Under Spoofed Header Attack',
              headers: ['Express Setting', 'Header Arriving at Express', '`req.ip` Value', 'Verdict'],
              rows: [
                {
                  rowHeader: '`false` (default)',
                  cells: [
                    '`1.2.3.4, 203.0.113.42`',
                    '`172.18.0.2` (gateway)',
                    'Loses real user IP ❌',
                  ],
                },
                {
                  rowHeader: '`true` (dangerous)',
                  cells: ['`1.2.3.4, 203.0.113.42`', '`1.2.3.4` (spoofed!)', 'Attacker fakes IP ❌'],
                },
                {
                  rowHeader: '`1` (exact 1 hop ✓)',
                  cells: [
                    '`1.2.3.4, 203.0.113.42`',
                    "`203.0.113.42` (Nginx's TCP peer!)",
                    'Tamper-proof real IP ✓',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Add `app.set("trust proxy", 1);` to `server/src/index.ts`',
          target: 'docker-beginner-simulation/server/src/index.ts',
          why: 'Place this right after `const app = express();` (line 14 of your existing `server/src/index.ts`) before CORS, JSON, and route middleware execute.',
          blocks: [
            {
              kind: 'code',
              filename: 'server/src/index.ts (lines 14–26)',
              language: 'typescript',
              code: `const app = express();
const PORT = process.env.PORT || 5000;

// Trust exactly 1 reverse-proxy hop (our Nginx gateway container)
app.set("trust proxy", 1);

app.use(cors({ ... }));
app.use(express.json());`,
            },
          ],
        },
      ],
    },
    {
      id: 't8-observability-logs',
      stage: 'Stage 3 · Observable & Defensive Proxy',
      eyebrow: 'Stage 3 · 08 / Observability',
      navTitle: '8. Structured Access Logs & Timing Split',
      heading: 'Split Proxy vs. Express Timing With Custom `log_format` (3 Steps)',
      goal: "When an endpoint feels slow, structured gateway logs tell you instantly whether the delay came from Express/Postgres or the user's connection.",
      steps: [
        {
          stepNumber: 1,
          title: 'Compare `$request_time` vs. `$upstream_response_time` (Latency Waterfall)',
          target: 'Timing Attribution Chart',
          why: '`$request_time` starts at the first byte arriving from the browser and ends after the last byte leaves Nginx; `$upstream_response_time` measures *only* the time Express took to reply. Toggle scenarios below!',
          blocks: [{ kind: 'diagram', diagramId: 't8-waterfall' }],
        },
        {
          stepNumber: 2,
          title: 'Decode Every Field in Your Custom Access Log',
          target: 'Log Field Reference',
          why: 'Standard Nginx logs miss upstream timing and forwarded headers. Logging structured fields to `/dev/stdout` feeds cleanly into `docker compose logs -f gateway`.',
          blocks: [
            {
              kind: 'table',
              id: 't8-log-cap',
              caption: 'Custom log_format gateway_obs Fields',
              headers: ['Nginx Variable', 'Sample Value', 'What It Tells You'],
              rows: [
                {
                  rowHeader: '`$remote_addr`',
                  cells: ['`203.0.113.42`', 'Caller TCP IP hitting gateway'],
                },
                {
                  rowHeader: '`$http_x_forwarded_for`',
                  cells: ['`-` (or upstream proxy)', 'Incoming proxy chain header (if present)'],
                },
                {
                  rowHeader: '`$upstream_addr`',
                  cells: ['`172.18.0.4:5000`', 'Exact container IP & port that handled the call'],
                },
                {
                  rowHeader: '`$status` / `$upstream_status`',
                  cells: ['`200` / `200`', 'Notice if gateway swapped a backend `502` vs native `404`'],
                },
                {
                  rowHeader: '`$request_time` / `$upstream_response_time`',
                  cells: ['`0.025` / `0.021`', 'Isolates client network lag from Postgres/Express lag'],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Declare `log_format` in `http {}` and Enable `access_log`',
          target: 'gateway/nginx.conf',
          why: '`log_format` is only legal in the `http {}` context; once declared there, `access_log /dev/stdout ...` emits clean machine-readable lines in Docker logs.',
          blocks: [
            {
              kind: 'code',
              filename: 'gateway/nginx.conf (Inside http {})',
              language: 'nginx',
              code: `log_format gateway_obs
    'ip=$remote_addr xff="$http_x_forwarded_for" '
    'req="$request" status=$status '
    'upstream=$upstream_addr up_status=$upstream_status '
    'rt=$request_time urt=$upstream_response_time';

access_log /dev/stdout gateway_obs;`,
            },
          ],
        },
      ],
    },
    {
      id: 't9-timeouts-buffering',
      stage: 'Stage 3 · Observable & Defensive Proxy',
      eyebrow: 'Stage 3 · 09 / Defensive Limits',
      navTitle: '9. Proxy Timeouts & Buffering Protection',
      heading: "Protect Express From Hangs & Slow Clients With Timeouts + Buffering (3 Steps)",
      goal: "Tighten Nginx's generous 60-second defaults and use memory buffering so one slow phone or stalled Postgres query can't freeze your API.",
      steps: [
        {
          stepNumber: 1,
          title: 'Understand the 3 Timeout Clocks & Replace 60s Defaults',
          target: 'Timeout Comparison Matrix',
          why: 'Nginx defaults all three timeouts to **60 seconds**—far too long for a snappy Todo CRUD API. Cutting dead connections fast returns a clean `504 Gateway Timeout` instead of hanging browser tabs for a full minute.',
          blocks: [
            {
              kind: 'table',
              id: 't9-to-cap',
              caption: 'Timeout Guardrails for Express (/api/)',
              headers: ['Directive', 'Default', 'Recommended', 'Clock Measures What?'],
              rows: [
                {
                  rowHeader: '`proxy_connect_timeout`',
                  cells: [
                    '`60s`',
                    '`3s`',
                    'TCP handshake to `server:5000` (container down/unresponsive)',
                  ],
                },
                {
                  rowHeader: '`proxy_read_timeout`',
                  cells: [
                    '`60s`',
                    '`15s`',
                    'Gap between two consecutive read chunks from Express (hung DB query → `504`)',
                  ],
                },
                {
                  rowHeader: '`proxy_send_timeout`',
                  cells: [
                    '`60s`',
                    '`15s`',
                    'Gap sending request bytes to Express (stalled Express accept queue)',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'See Why `proxy_buffering on;` Frees Node Sockets Early',
          target: 'Interactive Buffering Flow',
          why: "Think of `proxy_buffering on;` as a kitchen serving tray: Express dumps a 200 KB JSON list onto Nginx's tray in 5ms and immediately walks away to help the next user, while Nginx trickles bytes out to a slow 3G mobile client.",
          blocks: [{ kind: 'diagram', diagramId: 't9-buffering' }],
        },
        {
          stepNumber: 3,
          title: 'Apply Timeouts & Buffers Inside `location /api/`',
          target: 'gateway/nginx.conf',
          why: 'Nginx keeps `proxy_buffering on;` by default, and tuning `proxy_buffers` explicitly alongside your 3s/15s timeouts hardens every API call cleanly.',
          blocks: [
            {
              kind: 'code',
              filename: 'gateway/nginx.conf (Inside location /api/)',
              language: 'nginx',
              code: `location /api/ {
    proxy_pass http://server_api;
    proxy_http_version 1.1;

    proxy_connect_timeout 3s;
    proxy_read_timeout    15s;
    proxy_send_timeout    15s;

    proxy_buffering       on;
    proxy_buffers         8 16k;
    proxy_buffer_size     16k;
}`,
            },
          ],
        },
      ],
    },
    {
      id: 't10-safe-error-pages',
      stage: 'Stage 3 · Observable & Defensive Proxy',
      eyebrow: 'Stage 3 · 10 / Defensive Error Pages',
      navTitle: '10. Safe 502 / 504 Error Pages',
      heading: 'Serve Branded `502.html` & `504.html` Without Hiding Express Errors (3 Steps)',
      goal: 'Hide ugly Nginx version banners and dead upstream crashes cleanly while keeping real Express JSON `400`/`404` responses intact.',
      steps: [
        {
          stepNumber: 1,
          title: 'Intercept Edge Crashes (`502/503/504`)—Not Normal API `4xx` JSON',
          target: 'Error Matrix',
          why: '`proxy_intercept_errors on;` only rewrites codes explicitly listed in `error_page`. By mapping **only** `502`, `503`, and `504`, your Todo app still receives normal JSON validation errors (`400`, `404`) from Express unchanged!',
          blocks: [
            {
              kind: 'table',
              id: 't10-err-cap',
              caption: 'Which HTTP Errors Get Replaced by Custom HTML Pages',
              headers: ['Status Code', 'Who Produced It?', 'Intercepted?', 'Browser Receives'],
              rows: [
                {
                  rowHeader: '`400` / `404`',
                  cells: [
                    'Express route / validator',
                    '**No** (not in `error_page`)',
                    'Original Express JSON (`{ error: ... }`) ✓',
                  ],
                },
                {
                  rowHeader: '`502 Bad Gateway`',
                  cells: [
                    '`gateway` (`server` container stopped)',
                    '**Yes** → `/errors/502.html`',
                    'Clean static maintenance page (status `502`) ✓',
                  ],
                },
                {
                  rowHeader: '`504 Gateway Timeout`',
                  cells: [
                    '`gateway` (`15s` read timeout tripped)',
                    '**Yes** → `/errors/504.html`',
                    'Clean retry timeout page (status `504`) ✓',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Add Static Error HTML Files & Mark Error Locations `internal;`',
          target: 'gateway/errors/ + nginx.conf',
          why: "Marking `location = /502.html { internal; }` allows Nginx's own `error_page` handler to serve the file from `/etc/nginx/errors/` while blocking curious users from requesting internal templates directly—and `root` ensures it never recurses back to `client:80`!",
          blocks: [
            {
              kind: 'grid',
              items: [
                {
                  kind: 'code',
                  filename: 'gateway/Dockerfile (copy custom pages)',
                  language: 'dockerfile',
                  code: `FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY errors/ /etc/nginx/errors/

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`,
                },
                {
                  kind: 'code',
                  filename: 'gateway/nginx.conf (Error rules inside server {})',
                  language: 'nginx',
                  code: `proxy_intercept_errors on;
error_page 502 503 /502.html;
error_page 504 /504.html;

location = /502.html {
    root /etc/nginx/errors;
    internal;
}

location = /504.html {
    root /etc/nginx/errors;
    internal;
}`,
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Verify All Stage 3 Capabilities Live',
          target: 'Verification Drill',
          why: 'Test real IP forwarding, structured logs, and your `502.html` fallback intentionally before moving on to Stage 4.',
          blocks: [
            {
              kind: 'pipeline',
              nodes: [
                {
                  eyebrow: '1. Observability',
                  title: '`docker logs gateway`',
                  description: 'Shows `upstream=172...`, `rt=`, and `urt=` on every call.',
                  tone: 'api',
                },
                {
                  eyebrow: '2. Real IP Check',
                  title: 'Express `req.ip`',
                  description:
                    'Reads browser IP via `trust proxy: 1` instead of gateway container IP.',
                  tone: 'edge',
                },
                {
                  eyebrow: '3. Failure Drill',
                  title: '`compose stop server`',
                  description:
                    '`curl http://localhost:3000/api/todos` returns status `502` + custom HTML ✓',
                  tone: 'warn',
                },
              ],
            },
            {
              kind: 'callout',
              severity: 'success',
              title: 'Stage 3 Complete → Next: Stage 4 (Compression & Caching)',
              body: 'Click **Next Topic** to enter **Topic 11 (Stage 4)** for `gzip_proxied`, hashed asset caching, and Nginx\'s `add_header` trap, or open [MCQ](/mcq) to quiz Stages 2–4!',
            },
          ],
        },
      ],
    },
    {
      id: 't11-gzip-proxied',
      stage: 'Stage 4 · Compression & Asset Caching',
      eyebrow: 'Stage 4 · 11 / Compression',
      navTitle: '11. Gzip & Why gzip_proxied any Matters',
      heading: 'Compress Proxied Responses With `gzip_proxied any;` (3 Steps)',
      goal: 'Shrink React bundles and JSON payloads by ~70% at `gateway`—and fix the hidden reason Nginx skips compression behind `proxy_pass`.',
      steps: [
        {
          stepNumber: 1,
          title: 'Measure What Happens Without vs. With `gzip_proxied any;`',
          target: 'Payload Savings Chart',
          why: 'By default, when Nginx acts as a reverse proxy (forwarding from `client:80` or `server:5000`), it disables gzip assuming an upstream already handled it! Setting `gzip_proxied any;` tells `gateway` to compress proxied bundles and Express JSON responses too.',
          blocks: [{ kind: 'diagram', diagramId: 't11-gzip' }],
        },
        {
          stepNumber: 2,
          title: 'Pick Safe `gzip_types`, `gzip_min_length`, and `gzip_vary`',
          target: 'Directive Reference',
          why: "Never gzip tiny JSON pings (gzip header overhead actually makes tiny payloads *bigger*!) or already-compressed binaries (`.png`/`.woff2`). Focus strictly on text/code formats in your repo, including `favicon.svg`'s `image/svg+xml`!",
          blocks: [
            {
              kind: 'table',
              id: 't11-mat-cap',
              caption: 'Stage 4 Gzip Directives Inside http {}',
              headers: ['Directive', 'Setting', 'Purpose'],
              rows: [
                {
                  rowHeader: '`gzip on;` + `gzip_proxied`',
                  cells: [
                    '`any`',
                    'Compresses replies proxied from `client` and `server` regardless of upstream headers',
                  ],
                },
                {
                  rowHeader: '`gzip_types`',
                  cells: [
                    '`application/json text/css application/javascript image/svg+xml`',
                    'Covers Express JSON + Vite CSS/JS + SVG icon (`text/html` is included automatically)',
                  ],
                },
                {
                  rowHeader: '`gzip_min_length`',
                  cells: [
                    '`1024`',
                    'Skips tiny payloads < 1 KB (like `/api/health`) where compression costs more than it saves',
                  ],
                },
                {
                  rowHeader: '`gzip_vary`',
                  cells: [
                    '`on`',
                    "Sends `Vary: Accept-Encoding` so shared caches don't serve gzipped bytes to non-gzip callers",
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Add Compression to `http {}` in `gateway/nginx.conf`',
          target: 'gateway/nginx.conf',
          why: 'Putting `gzip` settings inside `http {}` applies compression uniformly across every proxied frontend asset and Express API endpoint.',
          blocks: [
            {
              kind: 'code',
              id: 'code-s4-gzip',
              filename: 'gateway/nginx.conf (Inside http {})',
              language: 'nginx',
              code: `gzip            on;
gzip_proxied    any;
gzip_comp_level 5;
gzip_min_length 1024;
gzip_vary       on;
gzip_types
    text/plain
    text/css
    application/json
    application/javascript
    image/svg+xml;`,
            },
          ],
        },
      ],
    },
    {
      id: 't12-vite-cache-split',
      stage: 'Stage 4 · Compression & Asset Caching',
      eyebrow: 'Stage 4 · 12 / Cache Strategy',
      navTitle: '12. Cache Split: Hashed Assets vs. HTML',
      heading: 'Split Cache Rules: Forever on Hashed `/assets/`, Revalidate `index.html` (3 Steps)',
      goal: 'Understand how Vite filenames let browsers cache JS/CSS for 1 full year without ever breaking after a new EC2 deploy.',
      steps: [
        {
          stepNumber: 1,
          title: 'Trace What Breaks When `index.html` Is Cached Like Assets',
          target: 'Interactive Cache Lifecycle SVG',
          why: 'Vite builds deterministic content hashes inside `/assets/` (`index-A1B2.js` → new deploy creates `index-Z9Y8.js`), while `index.html` always keeps the same URL `/index.html`! Toggle the failure mode below.',
          blocks: [{ kind: 'diagram', diagramId: 't12-cache-split' }],
        },
        {
          stepNumber: 2,
          title: 'Distinguish `no-cache` vs. `no-store`',
          target: 'Mental Model Diff',
          why: '`Cache-Control: no-cache` is notoriously misnamed: it **allows** storing `index.html`, requiring a fast ETag check (`304 Not Modified`) before reuse—while `no-store` forbids saving sensitive responses to disk completely.',
          blocks: [
            {
              kind: 'diff',
              before: {
                label: '`no-store` → Dynamic JSON (`/api/`)',
                items: [
                  'Browser writes **zero bytes** to HTTP cache on disk.',
                  'Every `/api/todos` request reads fresh Postgres state.',
                  'Protects private Todo data on shared machines ✓',
                ],
              },
              after: {
                label: '`no-cache` → SPA Entry (`index.html`)',
                items: [
                  'Browser keeps `index.html` + checks ETag on revisit.',
                  'If unchanged → tiny **`304 Not Modified`** (0 body bytes).',
                  'If deployed → fetches fresh `index.html` with new asset hashes ✓',
                ],
              },
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Lock Down Exact `Cache-Control` Headers Per Path Group',
          target: 'Cache Policy Table',
          why: 'Match the four route groups in `docker-beginner-simulation` so immutable bundles fly from local disk while UI entrypoints and JSON stay accurate.',
          blocks: [
            {
              kind: 'table',
              id: 't12-cache-cap',
              caption: 'Stage 4 Cache-Control Policy Across gateway',
              headers: ['Resource Type', '`location` Block', 'Header Value', 'Behavior'],
              rows: [
                {
                  rowHeader: 'Hashed Vite JS / CSS',
                  cells: [
                    '`location ^~ /assets/`',
                    '`public, max-age=31536000, immutable`',
                    'Hash guarantees immutability; zero revalidation for 1 year',
                  ],
                },
                {
                  rowHeader: '`/index.html` & SPA routes',
                  cells: [
                    '`location /`',
                    '`no-cache`',
                    'Always revalidates ETag so new deploys take effect instantly',
                  ],
                },
                {
                  rowHeader: 'Express REST API',
                  cells: [
                    '`location /api/`',
                    '`no-store`',
                    'Never caches live Todo database state on disk',
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 't13-add-header-trap',
      stage: 'Stage 4 · Compression & Asset Caching',
      eyebrow: 'Stage 4 · 13 / Critical Nginx Rule',
      navTitle: '13. The add_header Inheritance Trap',
      heading: "Prevent Header Loss With Nginx's `add_header` Inheritance Rule (3 Steps)",
      goal: 'Learn the #1 Nginx security pitfall before Stage 5: adding `Cache-Control` inside a `location` block wipes out parent `server {}` headers.',
      steps: [
        {
          stepNumber: 1,
          title: 'Watch Parent `server {}` Headers Vanish When a `location` Calls `add_header`',
          target: 'Interactive Inheritance Switch',
          why: 'Nginx does **not** merge `add_header` arrays across blocks! If your parent `server {}` sets security headers (like `X-Content-Type-Options: nosniff`) and `location ^~ /assets/` runs `add_header Cache-Control ...;`, Nginx drops every parent `add_header` for `/assets/`!',
          blocks: [{ kind: 'diagram', diagramId: 't13-add-header' }],
        },
        {
          stepNumber: 2,
          title: 'Compare Which Nginx Array Directives Drop Inheritance',
          target: 'Inheritance Table',
          why: 'Notice `proxy_set_header` behaves the *exact same way* in Nginx: declaring one directive in a child resets the inherited parent array for that directive type. Keeping shared snippets via `include` avoids repetition and silent bugs!',
          blocks: [
            {
              kind: 'table',
              id: 't13-inh-cap',
              caption: 'Nginx Array Directive Inheritance Behavior',
              headers: [
                'Directive Family',
                'Child Defines Zero',
                'Child Defines Any One (Reset!)',
              ],
              rows: [
                {
                  rowHeader: '`add_header`',
                  cells: [
                    'Inherits all parent `server {}` response headers',
                    'Drops **all** parent `add_header` rules—use `include snippets/...` inside the child too!',
                  ],
                },
                {
                  rowHeader: '`proxy_set_header`',
                  cells: [
                    'Inherits parent forwarded identity headers',
                    'Drops **all** parent `proxy_set_header` rules—include shared proxy header snippet!',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Use `location ^~ /assets/` + Shared Header Snippets Cleanly',
          target: 'gateway/nginx.conf',
          why: "Using `^~` priority prefix on `/assets/` stops future regex rules (like Stage 5's dotfile rules) from interfering while cleanly separating 1-year immutable asset caching from `no-cache` HTML.",
          blocks: [
            {
              kind: 'code',
              id: 'code-s4-cache',
              filename: 'gateway/nginx.conf (Cache split + add_header-safe snippet pattern)',
              language: 'nginx',
              code: `location ^~ /assets/ {
    proxy_pass http://client_spa;
    include    /etc/nginx/snippets/proxy_headers.conf;
    include    /etc/nginx/snippets/security_headers.conf;
    add_header Cache-Control "public, max-age=31536000, immutable" always;
}

location / {
    proxy_pass http://client_spa;
    include    /etc/nginx/snippets/proxy_headers.conf;
    include    /etc/nginx/snippets/security_headers.conf;
    add_header Cache-Control "no-cache" always;
}`,
            },
          ],
        },
      ],
    },
    {
      id: 't14-stage4-verify',
      stage: 'Stage 4 · Compression & Asset Caching',
      eyebrow: 'Stage 4 · 14 / Wire Verification',
      navTitle: '14. Verifying Gzip & Cache With curl',
      heading: 'Verify Compression & Cache Headers Over HTTP With `curl` (3 Steps)',
      goal: 'Confirm actual wire headers from `gateway` across compressed JSON, revalidated HTML, and immutable JS chunks.',
      steps: [
        {
          stepNumber: 1,
          title: 'Run the 4-Probe `curl` Verification Checklist',
          target: 'CLI Pipeline',
          why: 'Testing directly with `curl -I` shows the exact HTTP response headers sent by `gateway` without browser cache quirks getting in the way.',
          blocks: [
            {
              kind: 'pipeline',
              nodes: [
                {
                  eyebrow: 'Probe 1 · HTML',
                  title: '`curl -I :3000/`',
                  description:
                    'Must return `Cache-Control: no-cache` so deploys never serve stale bundles.',
                  tone: 'edge',
                },
                {
                  eyebrow: 'Probe 2 · Vite JS',
                  title: '`curl -I /assets/...js`',
                  description:
                    'Must return `public, max-age=31536000, immutable` + `Content-Encoding: gzip`.',
                  tone: 'static',
                },
                {
                  eyebrow: 'Probe 3 · API JSON (>1 KB)',
                  title: '`Accept-Encoding: gzip`',
                  description:
                    'Proxied `/api/todos` JSON ≥1024 bytes includes `Content-Encoding: gzip` + `Vary: Accept-Encoding`.',
                  tone: 'api',
                },
                {
                  eyebrow: 'Probe 4 · Tiny Healthcheck',
                  title: '`/api/health`',
                  description:
                    'Stays raw (<1024 bytes skipped cleanly by `gzip_min_length 1024;`).',
                  tone: 'neutral',
                },
              ],
            },
            {
              kind: 'code',
              id: 'code-s4-curl',
              filename: 'Stage 4 curl header verification',
              language: 'bash',
              code: `# 1. Find built hashed asset filename inside HTML and verify immutable cache + gzip
ASSET=$(curl -s http://localhost:3000/ | grep -oE '/assets/index-[^"]+\\.js' | head -n1)
curl -H "Accept-Encoding: gzip" -I "http://localhost:3000\${ASSET}"

# 2. Verify SPA index.html returns Cache-Control: no-cache
curl -H "Accept-Encoding: gzip" -I http://localhost:3000/

# 3. Verify proxied API response sends Content-Encoding: gzip when >= 1 KB
curl -H "Accept-Encoding: gzip" -i http://localhost:3000/api/todos | head -n 20`,
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Cross-Check Expected Headers Across Every Route',
          target: 'Verification Matrix',
          why: 'Compare your live `curl` output against this table—if `Content-Encoding: gzip` is missing on proxied calls, check `gzip_proxied any;` and `gzip_types` spelling first!',
          blocks: [
            {
              kind: 'table',
              id: 't14-exp-cap',
              caption: 'Expected Wire Headers After Completing Stage 4',
              headers: ['URL Probed', '`Content-Encoding`', '`Cache-Control`', '`Vary`'],
              rows: [
                {
                  rowHeader: '`/` (`index.html`)',
                  cells: ['`gzip` (if ≥ 1 KB)', '`no-cache`', '`Accept-Encoding`'],
                },
                {
                  rowHeader: '`/assets/index-*.js`',
                  cells: [
                    '`gzip` ✓',
                    '`public, max-age=31536000, immutable` ✓',
                    '`Accept-Encoding`',
                  ],
                },
                {
                  rowHeader: '`/api/todos` (≥ 1 KB)',
                  cells: ['`gzip` ✓', '`no-store` ✓', '`Accept-Encoding`'],
                },
                {
                  rowHeader: '`/api/health` (~50 B)',
                  cells: ['*(omitted — < 1024 B)*', '`no-store` ✓', '—'],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Complete Stages 2–4 With the Assessment Checkpoint',
          target: 'MCQ Assessment (20 Questions)',
          why: 'Your assessment page tests Stage 2 topology & Compose parity, Stage 3 upstreams, identity, logging & defensive limits, and Stage 4 gzip + cache rules.',
          blocks: [
            {
              kind: 'callout',
              severity: 'success',
              title: 'Stage 4 Ready-Check',
              body: 'Once hashed `/assets/` return `max-age=31536000, immutable`, `/` returns `no-cache`, and `/api/todos` JSON returns `Content-Encoding: gzip`, jump to [MCQ Assessment (Stages 2–4)](/mcq)!',
            },
          ],
        },
      ],
    },
  ],
};
