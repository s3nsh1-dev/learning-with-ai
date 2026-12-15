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
  heroTitle: 'Stages 2–4: Building Your Nginx Gateway From Scratch',
  heroLead:
    'Topics **1–5** (plus the **Stage 2 Summary**) split \`docker-beginner-simulation\` into a 3-container edge across dev, test, and prod; Topics **6–10** harden backend pools, real IP forwarding, logs, timeouts, and error pages; Topics **11–14** add compression and smart browser caching.',
  glossaryTitle: 'Stages 2–4 Plain-English Glossary',
  glossary: [
    {
      term: 'Reverse proxy',
      definition:
        'A reception-desk server that receives every visitor request first and forwards it behind the scenes to the right internal container.',
    },
    {
      term: 'ports vs. expose',
      definition:
        '`ports: "80:80"` opens a container port to the outside host and internet; `expose: ["80"]` lets only other containers on Docker\'s private network reach that port.',
    },
    {
      term: 'depends_on: service_healthy',
      definition:
        'A Docker Compose rule telling `gateway` to wait until `client` and `server` pass their healthchecks before accepting traffic.',
    },
    {
      term: '127.0.0.1 vs. localhost (Alpine)',
      definition:
        'Inside Alpine Linux, `wget http://localhost/` may try IPv6 `::1` and fail against IPv4 Nginx; using `127.0.0.1` avoids that mismatch.',
    },
    {
      term: 'upstream {} + static DNS',
      definition:
        'A named list of backend servers in `nginx.conf`; Nginx OSS looks up its container IP once at startup unless paired with `resolver 127.0.0.11` and a variable.',
    },
    {
      term: 'trust proxy',
      definition:
        'An Express setting (`app.set("trust proxy", 1)`) telling Express to read the visitor\'s real IP from `X-Forwarded-For` sent by Nginx instead of recording the gateway\'s IP.',
    },
    {
      term: 'proxy_buffering & proxy_intercept_errors',
      definition:
        'Buffering lets Express finish quickly into Nginx memory while Nginx streams to slow phones; intercepting errors swaps raw `502`/`504` crashes for clean HTML pages.',
    },
    {
      term: 'gzip_proxied any;',
      definition:
        'Tells Nginx to compress responses it receives through `proxy_pass`—by default Nginx skips gzip for proxied traffic.',
    },
    {
      term: 'immutable vs. no-cache',
      definition:
        'Content-hashed Vite assets (`/assets/index-abc.js`) can be cached safely for 1 year (`immutable`); `index.html` keeps a fixed URL so browsers must check for updates on each visit (`no-cache`).',
    },
    {
      term: 'add_header inheritance rule',
      definition:
        'Writing any `add_header` inside a `location {}` block cancels all `add_header` lines inherited from its parent `server {}` block unless you repeat them.',
    },
  ],
  topics: [
    {
      id: 't1-3container-split',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '01 / Target Topology',
      navTitle: '1. The 3-Container Topology & Port Isolation',
      heading: 'Understand the 3-Container Setup Before Writing Any Config',
      goal: 'See clearly what Stage 1 left us with, what Stage 2 actually creates, what a reverse proxy does, and why only `gateway` opens a public port.',
      steps: [
        {
          stepNumber: 1,
          title: 'Where We Start (Stage 1), What Changes (Stage 2), and What a Reverse Proxy Does',
          target: 'From → To Overview',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                '**Where your repo is right now:** In Stage 1, we only inspected your existing `docker-beginner-simulation` setup and learned how Nginx works on paper—we did **not** create any `gateway/` folder or `nginx.conf` file yet. Right now, your app runs with two application containers (`client` and `server`) plus PostgreSQL (`db`). Your `client` container currently runs Node 24 with `vite preview` on port `3000` (mapped to port `80` in production). Because `client` owns the front door, it is doing two separate jobs at once: serving your React files *and* forwarding `/api` calls to `server:5000` via `client/vite.config.ts`.',
                '**What a reverse proxy actually is:** Think of a **reverse proxy** as a single reception desk sitting in front of your building. Visitors on the internet only ever walk up to that reception desk—they never walk directly into your back rooms. The receptionist checks what the visitor asked for: if the URL starts with `/api/`, the request goes to your Express kitchen (`server`); if it is anything else (`/` or `/assets/...`), it goes to your static file room (`client`).',
                '**What changes in Stage 2 (and why `server` stays Node):** In Stage 2, we add a third container called **`gateway`** running Nginx to be that reception desk. Once `gateway` handles incoming requests and `/api/` forwarding, `client` no longer needs Node 24 or `vite preview` in production—we shrink `client` to a tiny static Nginx container serving only built HTML, CSS, and JS files. Meanwhile, `server` stays a Node/Express container (Nginx cannot execute Express JavaScript or query PostgreSQL; it only forwards `/api/` requests to Express). Putting `gateway` at the front door also avoids chaining two proxies together (`client` Nginx → `gateway` Nginx → Express), while letting us tweak proxy headers, timeouts, or HTTPS later by rebuilding only `gateway` in under a second instead of rebuilding the entire React app.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'How `ports:` vs. `expose:` Isolates Containers Across Dev, Test, and Prod',
          target: 'compose.yaml / prod-compose.yaml',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Docker Compose gives you two very different keywords for container ports, and mixing them up decides whether a container is open to the internet or locked inside Docker:',
              ],
              listType: 'ul',
              items: [
                '**`ports:` opens a street door to the host machine and internet.** Anything listed under `ports:` (like `"80:80"` on EC2 or `"3000:80"` on your laptop) lets your browser, Playwright, or any outside internet scanner connect directly from outside Docker.',
                '**`expose:` opens only an internal hallway door.** Containers listed with `expose: ["80"]` or `expose: ["5000"]` are reachable **only** by other containers sharing the same private Docker Compose network. An outside browser or port scanner cannot connect to them at all.',
              ],
            },
            {
              kind: 'prose',
              paragraphs: [
                'In Stage 2, **only `gateway` keeps `ports:`**. In production (`prod-compose.yaml`), `gateway` maps `"80:80"` so visitors reach your site on normal HTTP port `80`. In local development (`compose.yaml`) and automated tests (`test-compose.yaml`), `gateway` maps `"3000:80"`—which means your laptop browser and Playwright (`http://localhost:3000`) still hit the same port `3000` URL with zero test rewrites, except now every request goes through the real `gateway` Nginx on container port `80`. Both `client` (`expose: ["80"]`) and `server` (`expose: ["5000"]`) lose host `ports:` completely.',
              ],
            },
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
          title: 'Trace a Real Request vs. a Direct Port Scan on the Private Network',
          target: 'Network Boundary',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'To see how this protects your app, trace two attempts hitting your EC2 server (`3.7.136.55`):',
                'First, a real user opens your Todo app and fetches their list (`GET /api/todos`). The request arrives at host port `80`, enters `gateway`, matches the `/api/` rule, and travels across Docker\'s private bridge network to `http://server:5000/api/todos`. Express queries PostgreSQL and sends the JSON back through `gateway` to the browser.',
                'Second, an automated scanner on the internet tries probing `3.7.136.55:5000` directly to bypass your gateway and attack Express. Because `server` only uses `expose: ["5000"]` and publishes no host `ports:`, the host has nothing listening on port `5000`—the connection is blocked before it can even reach the Docker bridge.',
                'Use the toggles in the diagram below to compare production (`:80`), local dev/test (`:3000`), and a blocked direct port scan.',
              ],
            },
            { kind: 'diagram', diagramId: 't1-topology' },
          ],
        },
      ],
    },
    {
      id: 't2-gateway-files',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '02 / Build gateway/',
      navTitle: '2. Writing gateway/nginx.conf & Dockerfile',
      heading: 'Create `gateway/nginx.conf` and `gateway/Dockerfile`',
      goal: 'Create the new `gateway/` folder in `docker-beginner-simulation` and understand every line of your reverse-proxy config.',
      steps: [
        {
          stepNumber: 1,
          title: 'How `gateway/nginx.conf` Is Organized (`events`, `http`, `server`)',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'The base `nginx:stable-alpine` Docker image already ships with a default `/etc/nginx/nginx.conf` plus a drop-in folder `/etc/nginx/conf.d/default.conf`. For `gateway`, it is cleaner to replace `/etc/nginx/nginx.conf` completely so you can see and control every global setting in one file with no hidden defaults.',
                'Your top-level config has three nested blocks, each with one job:',
              ],
              listType: 'ol',
              items: [
                '**`events {}` (connection capacity):** Sits at the very top and configures how Nginx handles raw network sockets. Writing `worker_connections 1024;` allows each Nginx worker process to hold up to 1,024 simultaneous open sockets.',
                '**`http {}` (web engine rules):** Wraps all HTTP behavior—loading `/etc/nginx/mime.types` so browsers recognize `.css` and `.js` files properly, and turning on `sendfile on;` for efficient file transfers.',
                '**`server {}` (your listening port and routes):** Lives inside `http {}`. `listen 80;` tells Nginx to accept incoming HTTP traffic on container port `80`, and `server_name _;` acts as a wildcard matching any domain or localhost request.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Route `/api/` vs. `/` and Avoid the `proxy_pass` Trailing-Slash Trap',
          target: 'Routing & proxy_pass',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Inside `server {}`, we place two `location` blocks: `location /api/` and `location /`. When multiple prefix locations match a URL, Nginx always picks the **longest matching prefix**—not whichever appeared first in the file:',
              ],
              listType: 'ul',
              items: [
                '**`GET /api/todos`:** Matches both `/api/` (5 characters) and `/` (1 character). Because `5 > 1`, `/api/` wins and forwards the call to `http://server:5000`.',
                '**`GET /todos/42`:** Does not start with `/api/`, so it falls back to `location /` and goes to `http://client:80`. Your static `client` Nginx hands back `index.html`, and React Router draws the `/todos/42` view in the browser.',
                '**`GET /assets/app.js`:** Also falls to `location /` → `http://client:80`, which serves the compiled JavaScript file from disk.',
              ],
            },
            {
              kind: 'prose',
              paragraphs: [
                '**Watch out for the `proxy_pass` trailing-slash trap:** Notice we write `proxy_pass http://server:5000;` with **no** trailing slash after `5000`. Without a trailing slash, Nginx forwards the **full original path**—so `/api/todos` arrives at Express as `/api/todos`, which matches your Express routes. If you accidentally write `proxy_pass http://server:5000/;` (with a trailing `/`), Nginx **strips** the matched `/api/` prefix and sends `/todos` to Express, causing a `404`!',
                'Note that inside Docker Compose, `server` and `client` are not guesses—Docker\'s internal DNS resolves those service names automatically to their private container IPs. Never use `localhost` here: inside the `gateway` container, `localhost` means `gateway` itself, not `server` or `client`.',
              ],
            },
            { kind: 'diagram', diagramId: 't2-switchboard' },
          ],
        },
        {
          stepNumber: 3,
          title: 'Forward Real Caller Headers and Write the Complete `gateway/nginx.conf`',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'When `gateway` forwards a request to `server:5000`, `gateway` opens a brand-new internal TCP connection from itself to Express. Without extra headers, Express sees only `gateway`\'s private container IP (like `172.18.0.2`), loses the original domain name, and assumes the visitor used plain `http` even after HTTPS is added later.',
                'Adding four `proxy_set_header` lines alongside `proxy_http_version 1.1;` preserves the real caller details on every forwarded call:',
              ],
            },
            {
              kind: 'table',
              id: 't2-hdr-cap',
              caption: 'Proxy Headers Injected Before Forwarding',
              headers: ['Header', 'Value', 'Purpose'],
              rows: [
                {
                  rowHeader: '`Host`',
                  cells: ['`$host`', 'Original domain (`s3nsh1-dev.online` or `localhost`)'],
                },
                {
                  rowHeader: '`X-Real-IP`',
                  cells: ['`$remote_addr`', 'Real visitor IP connecting to `gateway`'],
                },
                {
                  rowHeader: '`X-Forwarded-For`',
                  cells: ['`$proxy_add_x_forwarded_for`', 'Appends visitor IP to the proxy chain'],
                },
                {
                  rowHeader: '`X-Forwarded-Proto`',
                  cells: ['`$scheme`', 'Records whether caller used `http` or `https`'],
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
          title: 'Package `gateway/Dockerfile` With `daemon off;`',
          target: 'gateway/Dockerfile',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Create `gateway/Dockerfile` right next to `gateway/nginx.conf`. It starts from `nginx:stable-alpine`, copies your config over `/etc/nginx/nginx.conf`, documents port `80`, and launches Nginx.',
                'Notice the final flag `-g "daemon off;"`: by default, Nginx forks into the background and immediately exits its starter process. Because Docker monitors whatever process started as PID 1, letting Nginx go into the background tricks Docker into thinking the container exited cleanly—so Docker stops the container right away. Passing `daemon off;` keeps Nginx running in the foreground as PID 1 and streams logs directly to `docker logs`.',
              ],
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
    {
      id: 't3-client-static',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: '03 / Decouple Frontend',
      navTitle: '3. Simplifying client/ to Pure Static Nginx',
      heading: 'Replace `vite preview` With Pure Static Nginx in `client/`',
      goal: 'Remove Node 24 and `vite preview` from the production `client` container so it only serves compiled static files.',
      steps: [
        {
          stepNumber: 1,
          title: 'Why Static Alpine Nginx Beats Running Node + `vite preview` in Prod',
          target: 'client/ Runtime',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Before Stage 2, your `client` Dockerfile compiled your React app into static HTML/CSS/JS inside `/app/dist`, and then copied Node 24 plus `vite preview` into the final image just to serve those files and proxy `/api/` calls. That left you with a ~180+ MB Node runtime exposed to the internet, even though Vite itself explicitly warns that `vite preview` is meant for local previewing—not production.',
                'Now that `gateway` handles public traffic and `/api/` forwarding, the final `client` container no longer needs Node.js, `pnpm`, or `vite.config.ts` at runtime. Switching the final image to `nginx:stable-alpine` shrinks `client` by roughly 75% (down to ~45 MB), removes unnecessary Node packages from your production surface, and means frontend containers only rebuild when React code changes.',
              ],
            },
            { kind: 'diagram', diagramId: 't3-footprint' },
          ],
        },
        {
          stepNumber: 2,
          title: 'Write `client/nginx.conf` With `try_files` for React Routing',
          target: 'client/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Because `gateway` already intercepted `/api/` requests before anything reaches `client`, `client/nginx.conf` only needs one job: hand out static files from `/usr/share/nginx/html`. Here we drop a small `server {}` snippet into `/etc/nginx/conf.d/default.conf`, inheriting global `events {}` and `http {}` defaults from the base image.',
                'Look at the line `try_files $uri $uri/ /index.html;` and trace two requests that `gateway` forwards to `client:80`:',
              ],
              listType: 'ol',
              items: [
                '**Real file on disk (`/assets/index.js`):** `$uri` matches `/usr/share/nginx/html/assets/index.js`, so Nginx serves that compiled JavaScript file directly.',
                '**React route (`/todos/42`):** There is no file or folder named `/todos/42` on disk. Instead of returning a `404`, `try_files` falls back to `/index.html` while keeping `/todos/42` in the browser\'s address bar. Once the browser runs your React bundle, React Router reads `/todos/42` and displays the right screen.',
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
        {
          stepNumber: 3,
          title: 'Update Stage 2 of `client/Dockerfile` (Keep `vite.config.ts` for Local Dev)',
          target: 'client/Dockerfile',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'In `client/Dockerfile`, keep Stage 1 (`node` + `pnpm run build` producing `/app/dist`) completely unchanged. Replace only Stage 2 so Docker copies `/app/dist/` and `client/nginx.conf` onto `nginx:stable-alpine` and exposes internal port `80`.',
                'Leave `server.proxy` inside `client/vite.config.ts` alone—you still use that when running `pnpm dev` locally on your machine outside Docker, while Docker production containers never run `vite.config.ts` at all.',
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
      heading: 'Wire `compose.yaml`, `test-compose.yaml`, and `prod-compose.yaml`',
      goal: 'Run the exact same 3-container topology across local dev, CI Playwright tests, and EC2 production—without startup `502` races.',
      steps: [
        {
          stepNumber: 1,
          title: 'Why All 3 Compose Files Must Use `gateway`',
          target: 'Environment Parity',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'It is tempting to put `gateway` only in `prod-compose.yaml` and leave local dev and CI tests on `vite preview`. Do not do that. Your GitHub Actions workflow runs Playwright end-to-end tests against `test-compose.yaml`. If `gateway` is missing from `test-compose.yaml`, Playwright tests Vite instead of Nginx—meaning a single typo or trailing-slash mistake in `gateway/nginx.conf` will pass every PR test and break only when it lands on EC2.',
                'Updating all three files keeps local dev, CI, and production aligned: `compose.yaml` and `test-compose.yaml` build `./gateway` locally and bind `"3000:80"` (matching Playwright\'s `http://localhost:3000` setting), while `prod-compose.yaml` pulls your published GHCR image and binds `"80:80"`. Across all three, `client` and `server` switch from `ports:` to `expose:` only.',
              ],
            },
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
          title: 'Stop Startup `502` Races With `depends_on: service_healthy`',
          target: 'Boot Ordering',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'When Docker Compose starts your stack, `gateway` (Nginx) boots in roughly `0.1s`, whereas `server` (Express) takes around `2s` to connect to PostgreSQL and bind port `5000`. If `gateway` only declares `depends_on: [client, server]` without a health condition, Docker starts `gateway` the moment the `server` container spawns—before Express is actually listening.',
                'Any browser or Playwright test hitting `gateway` during that 2-second gap receives an immediate **`502 Bad Gateway`** error. Adding `condition: service_healthy` for both `client` and `server` forces Compose to wait until both backends pass their healthchecks before opening `gateway` to traffic.',
              ],
            },
            { kind: 'diagram', diagramId: 't4-boot-timeline' },
          ],
        },
        {
          stepNumber: 3,
          title: 'Use `127.0.0.1` Instead of `localhost` in the `client` Alpine Healthcheck',
          target: 'prod-compose.yaml',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Inside `nginx:stable-alpine`, BusyBox `wget` is used for healthchecks. If you write `wget -qO- http://localhost/`, Alpine may resolve `localhost` to the IPv6 address `::1` first. Because our `client/nginx.conf` listens only on IPv4 (`listen 80;`), that IPv6 probe gets refused, marks `client` unhealthy forever, and prevents `gateway` from ever starting.',
                'Probing `http://127.0.0.1/` forces IPv4 loopback directly so the healthcheck passes reliably and unlocks `gateway`.',
              ],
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
      heading: 'Publish `-gateway` in `.github/workflows/ci.yml` and Verify Locally',
      goal: 'Ship the third container image through GitHub Actions and verify the full 3-container stack locally before moving to Stage 3.',
      steps: [
        {
          stepNumber: 1,
          title: 'How Your CI/CD Pipeline Tests and Ships the Gateway Image',
          target: '.github/workflows/ci.yml',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Your pipeline already splits work into pull-request tests and `main`-branch deployment. On every PR, the `test-e2e` job brings up `test-compose.yaml` and runs Playwright against `localhost:3000`—so once `test-compose.yaml` uses `gateway`, every PR automatically verifies your Nginx routing before code can merge.',
                'When code merges to `main`, `publish-images` builds and pushes container images to GHCR. Right now it builds `-client` and `-server`; adding a third build-and-push pair for `-gateway` makes sure the `deploy` job on EC2 finds the matching `sha-...` tag when running `prod-compose.yaml`.',
              ],
            },
            { kind: 'diagram', diagramId: 't5-cicd-flow' },
          ],
        },
        {
          stepNumber: 2,
          title: 'Add the `-gateway` Build & Push Steps to `publish-images`',
          target: '.github/workflows/ci.yml',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Inside the `publish-images` job of `.github/workflows/ci.yml`, mirror the existing `-client` and `-server` steps using `context: ./gateway` and the image name `ghcr.io/${{ github.repository }}-gateway`. Your EC2 `deploy` script already pulls every image listed in `prod-compose.yaml`, so no deploy-script change is needed.',
              ],
            },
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
          title: 'Verify Your Stage 2 Stack Locally Before Moving to Stage 3',
          target: 'Local Verification',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Run these four checks in order on your machine before committing. First, run `docker compose -f prod-compose.yaml config` to confirm the YAML merges cleanly and only `gateway` publishes a host port. Second, boot your local stack with `docker compose -f compose.yaml up -d --build`. Third, probe `http://localhost:3000/` and `http://localhost:3000/api/health` with `curl` to verify HTML comes from static Nginx and JSON comes from Express. Finally, run `pnpm test:e2e` to confirm every Playwright test passes through `gateway`.',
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
              title: 'Stage 2 Build Verified → Review Stage 2 Summary Next',
              body: 'With `compose.yaml` serving your app on `:3000` through `gateway` and `pnpm test:e2e` passing, review the **Stage 2 Summary** next to see every file changed in `docker-beginner-simulation` and what stays pending for **Topic 6 (Stage 3)** or [MCQ](/mcq).',
            },
          ],
        },
      ],
    },
    {
      id: 's2-stage2-summary',
      stage: 'Stage 2 · Dedicated Gateway',
      eyebrow: 'Stage 2 Summary / Ready for Stage 3',
      navTitle: 'Stage 2 Summary: Changes & Stage 3 Prep',
      heading: 'Stage 2 Summary: Everything Changed in `docker-beginner-simulation` & What Is Pending',
      goal: 'Review the exact 3-container baseline now sitting on branch `stage-5-prod-compose`—what was added, what checks pass locally, and what gaps Stage 3 (plus Stages 4–8) still must close.',
      steps: [
        {
          stepNumber: 1,
          title: 'Every File Created or Updated in `docker-beginner-simulation`',
          target: 'Repo Diff Inventory',
          why: 'Having an exact map of what Stage 2 changed lets you move straight into Stage 3 without guessing which files already exist or still belong to Stage 1.',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'All Stage 2 architecture work is now implemented inside `docker-beginner-simulation` (currently uncommitted local changes on branch `stage-5-prod-compose`). Your repo has been split into the **3-container edge** (`gateway` → `client` + `server`), shrinking the `client` Docker image from `623MB` (`Node 24 + vite preview`) down to `102MB` (`nginx:stable-alpine`, `28.6MB` content size).',
              ],
            },
            {
              kind: 'table',
              id: 's2-summary-files',
              caption: 'Files Modified or Added During Stage 2 Implementation',
              headers: ['File Path', 'Change', 'Role in Stage 2 Baseline'],
              rows: [
                {
                  rowHeader: '`gateway/nginx.conf`',
                  cells: [
                    '**Created**',
                    'Routes `/api/` → `http://server:5000` (intact path) and `/` → `http://client:80` on `:80`, injecting `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto`.',
                  ],
                },
                {
                  rowHeader: '`gateway/Dockerfile`',
                  cells: [
                    '**Created**',
                    'Packages `nginx:stable-alpine` on port `80` with `CMD ["nginx", "-g", "daemon off;"]`.',
                  ],
                },
                {
                  rowHeader: '`client/nginx.conf`',
                  cells: [
                    '**Created**',
                    'Static `/usr/share/nginx/html` server (`listen 80;`) using `try_files $uri $uri/ /index.html;` with no `/api/` proxy.',
                  ],
                },
                {
                  rowHeader: '`client/Dockerfile`',
                  cells: [
                    '**Updated**',
                    'Replaced Node 24 + `vite preview` in Stage 2 with `nginx:stable-alpine` exposing internal port `80` only.',
                  ],
                },
                {
                  rowHeader: '`compose.yaml`',
                  cells: [
                    '**Updated**',
                    'Adds `gateway` (`3000:80`) waiting on `client` (`wget -qO- http://127.0.0.1/`) + `server` (`service_healthy`); `client` (`80`) and `server` (`5000`) use `expose:` only.',
                  ],
                },
                {
                  rowHeader: '`test-compose.yaml`',
                  cells: [
                    '**Updated**',
                    'Mirrors `gateway` (`3000:80`) for Playwright E2E; `client` (`80`), `server` (`5000`), and `test-db` (`5432`, replacing `5433:5432`) use `expose:` only.',
                  ],
                },
                {
                  rowHeader: '`prod-compose.yaml`',
                  cells: [
                    '**Updated**',
                    'Runs `ghcr.io/...-gateway:${IMAGE_TAG:-latest}` on `"80:80"`, waiting on healthy `client` (`expose: ["80"]`) and `server` (`expose: ["5000"]`).',
                  ],
                },
                {
                  rowHeader: '`.github/workflows/ci.yml`',
                  cells: [
                    '**Updated**',
                    'Extracts `sha-...` metadata and builds/pushes `ghcr.io/${{ github.repository }}-gateway` alongside `-client` and `-server`.',
                  ],
                },
                {
                  rowHeader: '`package.json`',
                  cells: [
                    '**Updated**',
                    'Added `dev:up` / `dev:down` (`compose.yaml` stack) and `client:up` / `client:down` (standalone static `client` Nginx on `:8080`) next to `test:e2e`.',
                  ],
                },
                {
                  rowHeader: '`client/vite.config.ts`',
                  cells: [
                    '**Kept intact**',
                    'Preserved `server.proxy` solely for local non-Docker `pnpm dev` / `pnpm preview` workflows.',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'What Works Now vs. What Is Still Pending for Stage 3 (and Beyond)',
          target: 'Stage 3 Readiness Gap Check',
          why: 'Stage 2 separated the containers cleanly, but `gateway` and `server` still run bare defaults—knowing exact open gaps keeps Stage 3 focused.',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Local Stage 2 validation passes cleanly on your machine: all 3 Compose files pass `docker compose config -q`, `pnpm test:e2e` passes all `4` Playwright tests through `gateway` (`test-compose.yaml` on `:3000`), `pnpm dev:up` serves `/`, `/todos/42`, and `/api/health` through `gateway`, and `nginx -t` passes inside the running Compose network.',
                'However, notice two real behaviors discovered right at this Stage 2 handoff: first, standalone `docker run --rm docker-beginner-simulation-gateway nginx -t` (outside a Compose network) currently exits non-zero because `server` in `proxy_pass http://server:5000;` cannot resolve without Compose DNS (`resolver 127.0.0.11` arrives in Stage 3, and CI `nginx -t` handling in Stage 7). Second, the changes are still uncommitted locally on `stage-5-prod-compose`, so GHCR does not have a published `-gateway` tag yet until pushed/merged to `main`.',
              ],
            },
            {
              kind: 'table',
              id: 's2-summary-gaps',
              caption: 'Stage 2 Ready Baseline vs. Remaining Gaps Heading Into Stage 3',
              headers: ['Area', 'Verified Ready (Stage 2)', 'Pending Action (Stage 3 / Git)'],
              rows: [
                {
                  rowHeader: 'Port boundary & Compose parity',
                  cells: [
                    '`gateway` owns host ports (`3000:80` dev/test, `80:80` prod); `client` (`80`), `server` (`5000`), and `test-db` (`5432`) use `expose:` only; `pnpm test:e2e` passes `4/4`.',
                    'Commit & push local `stage-5-prod-compose` edits so GitHub Actions builds and publishes `-gateway:sha-...` to GHCR.',
                  ],
                },
                {
                  rowHeader: 'Upstream routing & DNS refresh',
                  cells: [
                    '`gateway/nginx.conf` proxies `/api/` → `http://server:5000` and `/` → `http://client:80` cleanly inside Compose.',
                    'Move targets into `upstream {}` blocks (`max_fails`, `least_conn`) and add `resolver 127.0.0.11 valid=10s` + variable `proxy_pass` so backend restarts do not serve stale-IP `502`s.',
                  ],
                },
                {
                  rowHeader: 'Visitor identity (`X-Forwarded-*`)',
                  cells: [
                    '`gateway/nginx.conf` stamps `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto`.',
                    'Add `app.set("trust proxy", 1);` inside `server/src/index.ts` so Express reads the visitor IP instead of `gateway`\'s bridge IP.',
                  ],
                },
                {
                  rowHeader: 'Logs, timeouts & error pages',
                  cells: [
                    '`depends_on: service_healthy` + `127.0.0.1` probe stops boot-time `502` races.',
                    'Add custom `log_format` (`$upstream_addr`, `$request_time`, `$upstream_response_time`), proxy timeouts/buffering, and custom `/502.html` + `/504.html` pages.',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'How Stage 2 Hands Off Into Stage 3 and Remaining Pipeline Work',
          target: 'Stage 2 → Stage 8 Roadmap',
          blocks: [
            {
              kind: 'pipeline',
              nodes: [
                {
                  eyebrow: 'STAGE 2 · DONE ✓',
                  title: '3-Container Edge',
                  description:
                    '`gateway`, static `client`, Compose parity, `ci.yml` build, and local E2E green (`pnpm test:e2e`).',
                  tone: 'api',
                },
                {
                  eyebrow: 'STAGE 3 · NEXT',
                  title: 'Pools, IP, Logs & 502',
                  description:
                    'Add `upstream {}` + `resolver 127.0.0.11`, `trust proxy: 1`, timing logs, timeouts, and `502`/`504` pages.',
                  tone: 'proxy',
                },
                {
                  eyebrow: 'STAGE 4 · PENDING',
                  title: 'Gzip & Cache Split',
                  description:
                    'Enable `gzip_proxied any;` plus `immutable` `/assets/` vs. `no-cache` `index.html` without breaking `add_header`.',
                  tone: 'static',
                },
                {
                  eyebrow: 'STAGES 5–8 + GIT',
                  title: 'Ship, Harden & TLS',
                  description:
                    'Commit & push to publish `-gateway` to GHCR, then add rate limits (`429`), security headers, HTTPS, and CI `nginx -t`.',
                  tone: 'warn',
                },
              ],
            },
            {
              kind: 'callout',
              severity: 'info',
              title: 'Ready to Begin Stage 3',
              body: 'Before starting Stage 3 edits on `docker-beginner-simulation`, commit or test your `stage-5-prod-compose` branch cleanly—then move directly to **Topic 6 (Upstream Blocks & DNS Caching Trap)** or test Stage 2 mastery in [MCQ](/mcq).',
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
      heading: 'Use Named `upstream {}` Pools and Avoid Docker\'s DNS Caching Trap',
      goal: 'Transition from inline `proxy_pass` addresses to named backend pools—and prevent `502` failures when backend containers restart.',
      steps: [
        {
          stepNumber: 1,
          title: 'Move Backend Addresses Into Named `upstream {}` Blocks',
          target: 'http {} Context',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'In Stage 2, we wrote `proxy_pass http://server:5000;` directly inside `location /api/`. That works for one static address, but it gives you nowhere to list multiple backend replicas or define failure rules when an instance misbehaves.',
                'In Stage 3, we move backend targets into named `upstream {}` blocks inside `http {}`—for example `upstream server_api` and `upstream client_spa`. Think of an `upstream` block like a speed-dial group: your `location /api/` block simply calls `proxy_pass http://server_api;`, while the `upstream` block controls failure tracking (`max_fails=3 fail_timeout=10s;`) and load balancing (`least_conn;` if you ever scale Express to two containers).',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Understand Nginx OSS\'s Static DNS Cache Trap When `server` Recreates',
          target: 'Docker DNS Behavior',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Here is a classic Docker + Nginx bug that catches almost everyone once. When `gateway` boots, Nginx OSS looks up `server` in Docker\'s DNS (`127.0.0.11`) **one time at startup** and caches the IP address (say `172.18.0.4`) in memory forever.',
                'Suppose `gateway` stays running while you recreate only the backend (`docker compose up -d --no-deps --force-recreate server`). Docker starts a fresh `server` container and assigns it a new IP, such as `172.18.0.7`. Even though Docker DNS now points `server` to `.0.7`, Nginx\'s static `upstream` block keeps dialing the dead `.0.4` IP—returning **`502 Bad Gateway`** on every `/api/` request until `gateway` is reloaded.',
                'Toggle the three states below to watch the IP mismatch happen and see how `resolver 127.0.0.11` fixes it.',
              ],
            },
            { kind: 'diagram', diagramId: 't6-dns-cache' },
          ],
        },
        {
          stepNumber: 3,
          title: 'Choose Static `upstream {}` vs. Dynamic `resolver 127.0.0.11` in `gateway/nginx.conf`',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'You have two clean ways to handle backend lookups depending on how your stack updates:',
              ],
              listType: 'ul',
              items: [
                '**Option A — Static `upstream {}` (best when deploys recreate/reload `gateway` too):** Supports `least_conn;`, `max_fails`, and connection pooling cleanly. If `server` restarts alone, run `nginx -s reload` inside `gateway`.',
                '**Option B — Dynamic `resolver 127.0.0.11 valid=10s;` + a variable (best when `server` restarts independently):** Putting the target URL into a variable (`set $api_target "http://server:5000";`) forces Nginx to re-query Docker\'s DNS server (`127.0.0.11`) every 10 seconds instead of caching at boot. Watch out for one catch: when `proxy_pass` uses a variable and you pass any path, Nginx stops appending the original path automatically, so pass `$api_target$request_uri` (or keep `$api_target` bare without a trailing slash).',
              ],
            },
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
                    'All containers roll out together or reload `gateway`',
                  ],
                },
                {
                  rowHeader: '`resolver 127.0.0.11 valid=10s;` + `set $api_target ...`',
                  cells: [
                    'Every `10s` automatically ✓',
                    'Single service DNS name (no multi-server block)',
                    '`server` / `client` restart without reloading `gateway`',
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
      heading: 'Make Express Read the Real Visitor IP With `trust proxy`',
      goal: 'Complete the forwarding handshake between `gateway` and Express (`server/src/index.ts`) without allowing IP spoofing.',
      steps: [
        {
          stepNumber: 1,
          title: 'Why Express Still Sees `gateway`\'s IP Until You Enable `trust proxy`',
          target: 'Express Request Identity',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'In Topic 2, we told Nginx to stamp `X-Forwarded-For` and `X-Forwarded-Proto` on every request forwarded to `server:5000`. Yet if you read `req.ip` inside Express right now, Express still returns `"::ffff:172.18.0.2"` (the `gateway` container\'s internal IP) and `req.protocol` still says `"http"` even after you enable HTTPS.',
                'That happens by design. Any browser or attacker on the internet can forge an `X-Forwarded-For` HTTP header manually, so Express ignores forwarded headers completely until you explicitly tell it which proxy hops in front of it are real.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Why `trust proxy: 1` Is Safe and `trust proxy: true` Is Dangerous',
          target: 'Spoofing Prevention',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'A common mistake is writing `app.set("trust proxy", true)`. Setting `true` tells Express to blindly trust **every** address inside `X-Forwarded-For`, allowing an attacker to send `X-Forwarded-For: 1.2.3.4` and trick your logs or rate limiters into thinking they came from `1.2.3.4`.',
                'Because our architecture has **exactly one** trusted proxy hop between the internet and Express (`Browser → gateway → Express`), setting **`app.set("trust proxy", 1)`** tells Express to peel back only that single `gateway` hop and stop. Even if an attacker injects a fake `1.2.3.4` at the start of `X-Forwarded-For`, Nginx appends the real TCP peer IP (`203.0.113.42`) to the end, and trusting `1` hop makes Express read `203.0.113.42` reliably.',
              ],
            },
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
                    'Loses real visitor IP ❌',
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
          target: 'server/src/index.ts',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Open `server/src/index.ts` in `docker-beginner-simulation` and add `app.set("trust proxy", 1);` immediately after `const app = express();`, before CORS, `express.json()`, and route handlers run.',
              ],
            },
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
      heading: 'Tell Slow Express Queries Apart From Slow Client Networks in Gateway Logs',
      goal: 'Add a custom `log_format` in `gateway/nginx.conf` so Docker logs pinpoint whether latency happened in Express/Postgres or on the user\'s network.',
      steps: [
        {
          stepNumber: 1,
          title: 'What `$request_time` vs. `$upstream_response_time` Tells You',
          target: 'Latency Comparison',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'When a user complains that loading todos feels slow, you need to know whether to inspect your SQL queries or blame a slow mobile network. Nginx gives you two timing variables that split those apart:',
              ],
              listType: 'ul',
              items: [
                '**`$request_time` (total end-to-end time):** Starts the moment Nginx receives the first byte from the browser and stops only after the last response byte finishes downloading to the user.',
                '**`$upstream_response_time` (backend time only):** Starts when Nginx connects to `server:5000` (or `client:80`) and stops as soon as the backend finishes handing the response to Nginx.',
              ],
            },
            {
              kind: 'prose',
              paragraphs: [
                'Compare those two numbers side by side: if `$request_time` is `1.86s` and `$upstream_response_time` is `1.85s`, Express or PostgreSQL took `1.85s`—look at your backend query. If `$request_time` is `2.41s` while `$upstream_response_time` is only `0.011s` (`11ms`), Express answered almost instantly and the `2.4s` delay happened while a slow 3G client downloaded the response.',
              ],
            },
            { kind: 'diagram', diagramId: 't8-waterfall' },
          ],
        },
        {
          stepNumber: 2,
          title: 'Every Field in Your Custom `log_format`',
          target: 'Log Fields',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Nginx\'s default `combined` access log omits upstream timing and which container handled the request. Defining a custom `log_format` named `gateway_obs` captures the visitor IP, incoming `X-Forwarded-For`, HTTP status, backend container IP (`$upstream_addr`), backend status (`$upstream_status`), and both timers.',
                'Watch `$status` vs. `$upstream_status` in particular: if Express crashed or didn\'t answer, `$upstream_status` shows `-` or `502` while `$status` shows whatever error page `gateway` sent to the browser.',
              ],
            },
            {
              kind: 'table',
              id: 't8-log-cap',
              caption: 'Custom log_format gateway_obs Fields',
              headers: ['Nginx Variable', 'Sample Value', 'What It Tells You'],
              rows: [
                {
                  rowHeader: '`$remote_addr`',
                  cells: ['`203.0.113.42`', 'Caller TCP IP hitting `gateway`'],
                },
                {
                  rowHeader: '`$http_x_forwarded_for`',
                  cells: ['`-` (or proxy chain)', 'Incoming `X-Forwarded-For` header (if present)'],
                },
                {
                  rowHeader: '`$upstream_addr`',
                  cells: ['`172.18.0.4:5000`', 'Exact container IP and port that handled the call'],
                },
                {
                  rowHeader: '`$status` / `$upstream_status`',
                  cells: ['`200` / `200`', 'Shows whether `gateway` replaced an upstream failure'],
                },
                {
                  rowHeader: '`$request_time` / `$upstream_response_time`',
                  cells: ['`0.025` / `0.021`', 'Separates client network lag from Express/Postgres lag'],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Declare `log_format` in `http {}` and Stream to `/dev/stdout`',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                '`log_format` is only allowed inside the `http {}` block—putting it inside `server {}` will fail `nginx -t`. Sending `access_log` to `/dev/stdout` ensures every log line shows up immediately when you run `docker compose logs -f gateway`.',
              ],
            },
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
      heading: 'Protect Express From Hung Queries and Slow Phones',
      goal: 'Tighten Nginx\'s 60-second default timeouts and understand how `proxy_buffering` keeps slow downloads from tying up Node.',
      steps: [
        {
          stepNumber: 1,
          title: 'Replace Nginx\'s 60-Second Defaults With Strict API Timeouts',
          target: 'Timeout Clocks',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'By default, Nginx sets all three proxy timeouts to **60 seconds**. For a fast Todo CRUD API, waiting a full minute on a stalled database query freezes browser tabs and piles up open connections inside `gateway` and Express.',
                'Instead, we tighten three separate clocks inside `location /api/`: `proxy_connect_timeout 3s` caps the initial TCP handshake to `server:5000`, `proxy_read_timeout 15s` caps how long Nginx waits between chunks of Express\'s reply (note: it resets on each chunk received, rather than capping total transfer time), and `proxy_send_timeout 15s` caps pauses while sending request data to Express. Tripping `proxy_read_timeout` fails cleanly with **`504 Gateway Timeout`** instead of hanging for 60 seconds.',
              ],
            },
            {
              kind: 'table',
              id: 't9-to-cap',
              caption: 'Timeout Guardrails for Express (/api/)',
              headers: ['Directive', 'Default', 'Recommended', 'What It Measures'],
              rows: [
                {
                  rowHeader: '`proxy_connect_timeout`',
                  cells: [
                    '`60s`',
                    '`3s`',
                    'TCP handshake to `server:5000` (container down or unreachable)',
                  ],
                },
                {
                  rowHeader: '`proxy_read_timeout`',
                  cells: [
                    '`60s`',
                    '`15s`',
                    'Wait between two consecutive reads from Express (hung DB query → `504`)',
                  ],
                },
                {
                  rowHeader: '`proxy_send_timeout`',
                  cells: [
                    '`60s`',
                    '`15s`',
                    'Wait between two writes sending the request body to Express',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'How `proxy_buffering on;` Frees Express Sockets Immediately',
          target: 'Buffering Mechanics',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Imagine a restaurant kitchen (`server`) and a serving tray at the counter (`gateway`). Without buffering (`proxy_buffering off`), Express cannot finish a request until a slow 3G mobile user finishes downloading every single byte—so one slow phone locks up that Express response socket for several seconds.',
                'With `proxy_buffering on;` (Nginx\'s default), Express dumps the entire 200 KB JSON response onto Nginx\'s memory tray in a few milliseconds and immediately walks away to handle the next API call, while Nginx trickles the bytes out at whatever speed the user\'s phone can accept. (You only ever turn `proxy_buffering off;` on routes that push real-time streaming events like Server-Sent Events.)',
              ],
            },
            { kind: 'diagram', diagramId: 't9-buffering' },
          ],
        },
        {
          stepNumber: 3,
          title: 'Configure Timeouts & Buffers Inside `location /api/`',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Add the three tighter timeouts and explicit buffer sizes (`8 16k` + `16k` initial buffer) directly inside `location /api/` in `gateway/nginx.conf`.',
              ],
            },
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
      heading: 'Show Clean `502.html` & `504.html` Pages Without Swallowing Express `4xx` JSON',
      goal: 'Serve friendly maintenance pages when an upstream crashes or times out while leaving normal Express validation errors untouched.',
      steps: [
        {
          stepNumber: 1,
          title: 'Intercept Gateway Failures (`502/503/504`)—Not Normal Express `400`/`404` JSON',
          target: 'proxy_intercept_errors',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'By default, when Express is stopped or hangs past `15s`, Nginx sends a stark white HTML error page showing the raw Nginx version banner. On the other hand, if you intercept *every* error status indiscriminately, you could accidentally replace valid JSON responses from Express—like `404 { "error": "Todo not found" }`—with an HTML page, breaking your React UI\'s error handling.',
                'Turning on `proxy_intercept_errors on;` tells Nginx to check its `error_page` list when an upstream responds with an error. Because we map **only** `502`, `503`, and `504` in `error_page`, Express\'s `400` and `404` JSON responses pass straight through to React untouched, while dead-backend crashes (`502`) or timeouts (`504`) get cleanly replaced with static HTML.',
              ],
            },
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
                    '**No** (not listed in `error_page`)',
                    'Original Express JSON (`{ error: ... }`) ✓',
                  ],
                },
                {
                  rowHeader: '`502 Bad Gateway`',
                  cells: [
                    '`gateway` (`server` container stopped)',
                    '**Yes** → `/502.html`',
                    'Clean static maintenance page (status `502`) ✓',
                  ],
                },
                {
                  rowHeader: '`504 Gateway Timeout`',
                  cells: [
                    '`gateway` (`15s` read timeout tripped)',
                    '**Yes** → `/504.html`',
                    'Clean retry timeout page (status `504`) ✓',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Bundle `gateway/errors/` and Mark Error Locations `internal;`',
          target: 'gateway/Dockerfile + nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Create `gateway/errors/502.html` and `gateway/errors/504.html` with clean generic copy—never print internal hostnames (`server:5000`), container IPs, or stack traces. Update `gateway/Dockerfile` to copy `errors/` into `/etc/nginx/errors/`.',
                'Inside `gateway/nginx.conf`, add exact-match blocks `location = /502.html` and `location = /504.html` with two crucial lines: `root /etc/nginx/errors;` (so Nginx reads the static file off its own disk instead of forwarding `/502.html` to `client:80`!) and `internal;` (so Nginx\'s own `error_page` handler can render it, while curious users visiting `/502.html` directly get a `404`).',
              ],
            },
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
          title: 'Verify Stage 3 Logs, Real Client IP, and the `502` Fallback',
          target: 'Stage 3 Verification',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Test all three Stage 3 behaviors before moving on to Stage 4:',
              ],
              listType: 'ol',
              items: [
                '**Inspect structured logs:** Run `docker compose logs -f gateway` and hit `/api/todos`—confirm each line prints `upstream=172...`, `rt=`, and `urt=`.',
                '**Check Express real IP:** Verify Express logs or returns the browser\'s `req.ip` (not `172.18.0.x`) thanks to `app.set("trust proxy", 1)`.',
                '**Run the `502` failure drill:** Stop `server` briefly (`docker compose stop server`), run `curl -i http://localhost:3000/api/todos`, confirm you receive HTTP `502` with your clean `502.html` body, then start `server` back up (`docker compose start server`).',
              ],
            },
            {
              kind: 'callout',
              severity: 'success',
              title: 'Stage 3 Complete → Next: Stage 4 (Compression & Caching)',
              body: 'Click **Next Topic** to move into **Topic 11 (Stage 4)** for `gzip_proxied any;`, Vite cache splitting, and Nginx\'s `add_header` rule, or practice in [MCQ](/mcq).',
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
      heading: 'Compress Proxied Bundles and JSON With `gzip_proxied any;`',
      goal: 'Cut download sizes by roughly 70% at `gateway`—and fix the reason `gzip on;` alone skips proxied responses.',
      steps: [
        {
          stepNumber: 1,
          title: 'Why `gzip on;` Alone Silently Skips Responses From `client` and `server`',
          target: 'gzip_proxied any;',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Turning on `gzip on;` is enough when Nginx reads files straight off its own disk. However, `gateway` does not read your React bundles or JSON off local disk—it receives them over HTTP through `proxy_pass` from `client:80` and `server:5000`.',
                'By default (`gzip_proxied off`), Nginx refuses to compress any response that came from a proxied upstream, assuming the backend already handled it. Because neither our static `client` nor Express compresses those payloads, every ~192 KB React bundle and ~64 KB JSON list ships raw unless you explicitly add **`gzip_proxied any;`**.',
              ],
            },
            { kind: 'diagram', diagramId: 't11-gzip' },
          ],
        },
        {
          stepNumber: 2,
          title: 'Pick Safe `gzip_types`, `gzip_min_length`, and `gzip_vary` Settings',
          target: 'Compression Tuning',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Compression is only a win on uncompressed text formats larger than roughly 1 KB. Trying to gzip a tiny 50-byte response like `/api/health` actually makes it *larger* once the gzip header is added, while re-compressing binary files like `.png` or `.woff2` wastes CPU for zero savings.',
                'Configure `gzip_types` to cover CSS, JSON, JavaScript, plain text, and `image/svg+xml` (for `favicon.svg`—`text/html` is always included automatically when `gzip on;`). Pair that with `gzip_min_length 1024;` to skip sub-1 KB responses, and `gzip_vary on;` to attach `Vary: Accept-Encoding` so shared caches never hand gzipped bytes to a client that cannot decompress them.',
              ],
            },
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
                    'Covers Express JSON + Vite CSS/JS + SVG icon (`text/html` included automatically)',
                  ],
                },
                {
                  rowHeader: '`gzip_min_length`',
                  cells: [
                    '`1024`',
                    'Skips payloads under 1 KB (like `/api/health`) where compression adds overhead',
                  ],
                },
                {
                  rowHeader: '`gzip_vary`',
                  cells: [
                    '`on`',
                    'Adds `Vary: Accept-Encoding` so shared caches separate gzipped and plain versions',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Add the Gzip Configuration Inside `http {}` in `gateway/nginx.conf`',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Place these directives inside the `http {}` block of `gateway/nginx.conf` so compression applies consistently to both frontend assets from `client:80` and API payloads from `server:5000`.',
              ],
            },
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
      heading: 'Cache Hashed `/assets/` for 1 Year While Always Revalidating `index.html`',
      goal: 'Make repeat page loads instant using Vite\'s filename hashes without breaking users whenever you deploy a new build.',
      steps: [
        {
          stepNumber: 1,
          title: 'Why `index.html` and `/assets/` Must Have Opposite Cache Rules',
          target: 'Content-Hash Cache Busting',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'When Vite builds your React app, it embeds a hash of the file contents directly into every asset filename under `/assets/`—for example `/assets/index-A1B2.js`. When you change React code and deploy a new version to EC2, Vite generates a *brand-new* filename like `/assets/index-Z9Y8.js` and updates the `<script src="...">` tag inside `index.html`.',
                'Because `/assets/index-A1B2.js` never changes its contents under that filename, browsers can safely cache `/assets/` files for an entire year (`31536000` seconds) without ever checking the server again. By contrast, `index.html` always keeps the same URL (`/` or `/index.html`). If you accidentally tell browsers to cache `index.html` for a year, returning users will load the old cached `index.html` after your EC2 deploy, request the deleted `index-A1B2.js`, get a `404`, and see a blank broken screen.',
                'Toggle between the broken setup and the split cache strategy below to trace both paths.',
              ],
            },
            { kind: 'diagram', diagramId: 't12-cache-split' },
          ],
        },
        {
          stepNumber: 2,
          title: 'Understand `no-cache` vs. `no-store` (They Do Very Different Things)',
          target: 'Cache-Control Semantics',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Two HTTP `Cache-Control` values sound almost identical but work completely differently:',
              ],
              listType: 'ul',
              items: [
                '**`Cache-Control: no-cache` (use for `index.html`):** Despite its confusing name, `no-cache` **does** allow the browser to store `index.html`. It simply requires the browser to make a quick check (`ETag`) with the server before reusing it. If you haven\'t deployed anything new, `gateway` replies with a tiny `304 Not Modified` (no HTML body downloaded). The moment you deploy a new version, `ETag` mismatches and the browser immediately gets the fresh `index.html` pointing to `/assets/index-Z9Y8.js`.',
                '**`Cache-Control: no-store` (use for `/api/`):** `no-store` forbids the browser or shared caches from saving any copy of the response on disk at all. Every call to `/api/todos` hits Express for live PostgreSQL data, and private user todo items aren\'t left in browser disk cache.',
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Set Exact `Cache-Control` Headers Across All 3 Route Groups',
          target: 'Cache Policy Reference',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Putting those rules together gives `gateway` three clean caching tiers matching the exact file types in `docker-beginner-simulation`.',
              ],
            },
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
                    'Hash guarantees file never mutates; zero network checks for 1 year',
                  ],
                },
                {
                  rowHeader: '`/index.html` & SPA routes',
                  cells: [
                    '`location /`',
                    '`no-cache`',
                    'Revalidates ETag on each visit so new deploys apply immediately',
                  ],
                },
                {
                  rowHeader: 'Express REST API',
                  cells: [
                    '`location /api/`',
                    '`no-store`',
                    'Never saves live Todo database JSON to disk cache',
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
      heading: 'Prevent Silent Header Loss With Nginx\'s `add_header` Inheritance Rule',
      goal: 'Learn why setting `Cache-Control` inside a `location` block erases parent `server {}` security headers—and prevent it cleanly.',
      steps: [
        {
          stepNumber: 1,
          title: 'Why Adding `add_header` Inside a `location` Drops All Parent `server {}` Headers',
          target: 'Inheritance Rule',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'This is the #1 Nginx pitfall before adding security headers in Stage 5. Most developers assume `add_header` rules combine cleanly from parent `server {}` down into child `location {}` blocks—just like CSS styles cascade. **Nginx does not work that way.**',
                'Whenever a child `location` block defines **any** `add_header` directive at all—such as `add_header Cache-Control "public, max-age=31536000, immutable";` inside `location ^~ /assets/`—Nginx **throws away every single `add_header` defined in the parent `server {}` or `http {}` block** for requests matching that location! So if you put `X-Content-Type-Options: nosniff` in `server {}` and `Cache-Control` in `location ^~ /assets/`, every `/assets/` response silently loses `nosniff`.',
                'Toggle the diagram below to see how the parent headers vanish and how `include` fixes it.',
              ],
            },
            { kind: 'diagram', diagramId: 't13-add-header' },
          ],
        },
        {
          stepNumber: 2,
          title: 'Watch Out: `proxy_set_header` Has the Exact Same Override Rule',
          target: 'Array Directive Rule',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'This "child clears parent if any directive is defined" rule is not unique to `add_header`—`proxy_set_header` behaves the exact same way. If you declare shared `proxy_set_header` lines inside `server {}` and then add just one `proxy_set_header` inside `location /api/`, Nginx clears all the parent `proxy_set_header` lines for `/api/`.',
                'The cleanest solution in Nginx is storing shared headers in small snippet files (for example `/etc/nginx/snippets/proxy_headers.conf` and `/etc/nginx/snippets/security_headers.conf`) and `include`-ing them wherever you add per-location headers. You avoid copy-paste errors and never silently drop headers.',
              ],
            },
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
                    'Drops **all** parent `add_header` rules—`include` shared headers inside the child too',
                  ],
                },
                {
                  rowHeader: '`proxy_set_header`',
                  cells: [
                    'Inherits parent forwarded identity headers',
                    'Drops **all** parent `proxy_set_header` rules—`include` shared proxy headers inside the child',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Wire `location ^~ /assets/` and `location /` Safely in `gateway/nginx.conf`',
          target: 'gateway/nginx.conf',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Notice the `^~` modifier on `location ^~ /assets/`: it makes `/assets/` a priority prefix match, meaning Nginx stops checking later regex blocks once `/assets/` matches. That prevents future regex rules (such as Stage 5 security or caching regexes) from accidentally overriding your 1-year `immutable` asset caching. Remember to add `always` at the end of `add_header` too so headers still appear on error responses (`4xx`/`5xx`), not only `200`/`304`.',
              ],
            },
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
      heading: 'Verify Compression and Cache Headers Directly With `curl`',
      goal: 'Inspect exact HTTP headers returned by `gateway` across HTML, hashed JS assets, large JSON payloads, and small healthcheck responses.',
      steps: [
        {
          stepNumber: 1,
          title: 'Probe All 4 Route Types Using `curl -H "Accept-Encoding: gzip" -I`',
          target: 'CLI Verification',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Browsers hide cached responses and decompress gzip automatically, which makes it hard to verify what `gateway` actually sent over the wire. Using `curl` with `-H "Accept-Encoding: gzip"` lets you inspect raw HTTP response headers directly.',
                'Run four quick probes against `http://localhost:3000`:',
              ],
              listType: 'ol',
              items: [
                '**`GET /` (`index.html`):** Confirm `Cache-Control: no-cache` appears so deploys never leave browsers stuck on stale HTML.',
                '**`GET /assets/index-*.js`:** Confirm `Cache-Control: public, max-age=31536000, immutable`, `Content-Encoding: gzip`, and `Vary: Accept-Encoding`.',
                '**`GET /api/todos` (when body ≥ 1 KB):** Confirm `Content-Encoding: gzip` and `Cache-Control: no-store`.',
                '**`GET /api/health` (~50 bytes):** Confirm `Content-Encoding: gzip` is **omitted**, proving `gzip_min_length 1024;` skipped the tiny healthcheck cleanly.',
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
          title: 'Match Your Live Headers and Diagnose Common Mistakes',
          target: 'Expected Wire Headers',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Compare your `curl` output against the expected headers below. If `Content-Encoding: gzip` is missing on `/assets/*.js` or `/api/todos`, check two things first: confirm `gzip_proxied any;` is present inside `http {}`, and confirm the exact MIME type (`application/javascript` or `application/json`) is spelled correctly in `gzip_types`. Note also that `/api/todos` only compresses once there are enough todos in PostgreSQL to cross `1024` bytes.',
              ],
            },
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
          title: 'Test Yourself on Stages 2–4 With the MCQ Checkpoint',
          target: 'MCQ Assessment',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Once your live `curl` checks confirm `no-cache` on `index.html`, 1-year `immutable` caching on `/assets/`, and `gzip` on proxied bundles and JSON, take the 20-question assessment to lock in the concepts from Stages 2–4 before moving on to Stage 5 security hardening.',
              ],
            },
            {
              kind: 'callout',
              severity: 'success',
              title: 'Stage 4 Ready-Check',
              body: 'Open [MCQ Assessment (Stages 2–4)](/mcq) to test port isolation, Compose parity, DNS caching, `trust proxy`, `gzip_proxied`, cache splitting, and `add_header` inheritance.',
            },
          ],
        },
      ],
    },
  ],
};
