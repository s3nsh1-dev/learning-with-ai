import type { LessonConfig } from '../types';

export const DISPOSABLE_QA_LESSON: LessonConfig = {
  storageKey: 'learning-ai:reverse-proxy:disposable-qa-s01',
  sidebarStorageKey: 'learning_disposable_sidebar_collapsed',
  documentTitle: 'Reverse Proxy Q&A Scratchpad — 13 Plain-English Answers',
  sidebarTitle: 'Reverse Proxy Deep-Dive Q&A',
  sidebarProgressLabel: 'REVIEWED',
  sidebarToggleText: 'Questions',
  navAriaLabel: 'Questions',
  completeLabelPending: 'Mark Question Reviewed',
  completeLabelDone: 'Reviewed ✓',
  nextButtonLabel: 'Next Question',
  numberZeroBased: true,
  heroTitle: 'Reverse Proxy & Nginx Architecture: Your Questions Answered',
  heroLead:
    'Plain-English explanations for your mental models, Nginx internals, Stage 1 vs. Stage 2 confusion, and container network flow—grounded in `docker-beginner-simulation`.',
  glossaryTitle: 'Q&A Plain-English Glossary',
  glossary: [
    {
      term: 'URI',
      definition: 'The path and query string after the domain name (for example `/api/todos?done=true`).',
    },
    {
      term: 'DNS',
      definition:
        'Internet address lookup that translates a domain name like `s3nsh1-dev.online` into a server IP like `3.7.136.55`.',
    },
    {
      term: 'Event Loop',
      definition:
        'A Linux mechanism where Nginx waits quietly until a network socket sends or receives bytes, rather than spinning in a loop checking files.',
    },
    {
      term: 'Regex (`~`)',
      definition:
        'Pattern-matching syntax for URLs; `\\.` matches an actual period character instead of "any character".',
    },
    {
      term: 'SPA (Single-Page App)',
      definition:
        'A browser-side React app that reads the URL bar (`window.location.pathname`) and swaps screens in JavaScript without reloading HTML.',
    },
    {
      term: 'X-Forwarded-For / Proto',
      definition:
        'HTTP headers added by a reverse proxy so Express knows the visitor\'s real IP and whether they connected over HTTPS.',
    },
    {
      term: 'File Descriptor (`ulimit -n`)',
      definition:
        'An operating-system table slot for each open file or TCP socket; Linux containers often start with a default limit of `1024` per process.',
    },
    {
      term: 'SMT / Hyper-Threading',
      definition:
        'A CPU feature letting one physical core run two (or more) instruction threads so idle memory waits are shared.',
    },
    {
      term: 'TLS (Transport Layer Security)',
      definition:
        'The cryptographic protocol behind HTTPS that encrypts traffic, detects tampering, and proves a server owns its domain.',
    },
    {
      term: 'Asymmetric vs. Symmetric Keys',
      definition:
        'Public/private key pairs verify identity during the TLS handshake; one fast shared key then encrypts all HTTP requests and replies.',
    },
    {
      term: "Certificate Authority (CA) / Let's Encrypt",
      definition:
        'A trusted third party whose digital signature on a certificate tells browsers your domain belongs to your server.',
    },
  ],
  topics: [
    {
      id: 'q0-uri-443',
      eyebrow: 'Question 0 / Request Lifecycle',
      navTitle: 'Q0. What is URI & Port 443 Mental Model',
      heading: 'What is a URI, and Is Your Domain → Port 443 → Nginx → React Mental Model Right?',
      questionQuote: {
        label: 'Your model:',
        text: 'User visits domain → redirected to IP → lands on port 443 → wired to Nginx running a loop serving/filtering static files → shows pages based on React routes.',
      },
      shortAnswer:
        "A **URI** is the path and query string after your domain (such as `/api/todos?done=true`). Your overall picture is **90% right**—you just need three tweaks: DNS *looks up* the IP (no redirect), Nginx waits on an *event loop* instead of looping over files, and React routes run inside the *user's browser* after Nginx sends `index.html`.",
      steps: [
        {
          stepNumber: 1,
          title: 'What You Got Right vs. Three Small Corrections',
          target: 'Mental Model Check',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Your big-picture instinct is solid: traffic lands on your EC2 server at port `443`, Nginx inspects the request, and it either returns static frontend files or forwards API calls to Express.',
                'Three small details work differently under the hood:',
              ],
              listType: 'ol',
              items: [
                '**DNS is a lookup, not a redirect:** Hostinger DNS simply tells the browser that `s3nsh1-dev.online` lives at IP `3.7.136.55`. The browser then connects straight to `3.7.136.55:443`—no HTTP redirect happens.',
                '**Nginx uses an event loop, not a file loop:** Nginx does not constantly scan files on disk. It sleeps waiting for Linux to notify it when bytes arrive on socket `443`, checks the URI against its rules once, sends back the response, and goes back to sleep.',
                '**React routes run in Chrome, not in Nginx:** Nginx only knows files inside `./dist`. When someone visits `/todos/42`, Nginx sees no file named `/todos/42` and hands back `index.html`. Chrome loads the React JavaScript bundle, reads `/todos/42` from the address bar, and renders that page.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Map: URL vs. URI & End-to-End Request Flow',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q0-uri-443' }],
        },
      ],
    },
    {
      id: 'q1-confd-vs-nginxconf',
      eyebrow: 'Question 1 / Config Organization',
      navTitle: 'Q1. Why Use conf.d/ Instead of nginx.conf?',
      heading: 'If `conf.d/default.conf` Gets Pasted Into `nginx.conf`, Why Not Just Edit `nginx.conf`?',
      questionQuote: {
        label: 'Your question:',
        text: "If Nginx automatically pastes `conf.d/default.conf` into `nginx.conf`, what is the point of splitting it instead of writing everything directly in `nginx.conf`?",
      },
      shortAnswer:
        "For a dedicated single-app Docker `gateway`, editing `nginx.conf` directly **is** cleaner and clearer! `conf.d/*.conf` exists mainly for traditional VMs hosting multiple websites so each app can drop in its own file without touching Nginx's global settings.",
      steps: [
        {
          stepNumber: 1,
          title: 'When One Full `nginx.conf` Wins vs. When `conf.d/` Wins',
          target: 'Config Layout',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'In the official `nginx:stable-alpine` image, `/etc/nginx/nginx.conf` contains global blocks (`events {}`, `http {}`, MIME types, logging) and ends with `include /etc/nginx/conf.d/*.conf;`. That means Nginx literally reads `conf.d/default.conf` as if it were pasted inside `http {}`.',
                '**When writing one full `gateway/nginx.conf` is better:** For our reverse proxy (`gateway`), you eventually configure `http {}`-level features like `upstream`, custom `log_format`, `gzip`, and rate-limit zones alongside `server {}`. Writing one complete `gateway/nginx.conf` keeps everything visible in one place with zero hidden defaults from the base image.',
                '**When `conf.d/default.conf` is better:** For our tiny static `client` container (which only needs a 9-line `server {}` block serving `/usr/share/nginx/html`) or on a shared Linux VM hosting `blog.conf` and `shop.conf` side by side, dropping a file into `conf.d/` lets you inherit Nginx\'s default MIME types and worker setup without rewriting them.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Map: Multi-Site Drop-In vs. Single-File Gateway',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q1-confd' }],
        },
      ],
    },
    {
      id: 'q2-workers-ratelimit',
      eyebrow: 'Question 2 / Concurrency vs. Rate Limiting',
      navTitle: 'Q2. worker_connections 1024 & limit_req_zone',
      heading:
        'What Does `worker_connections 1024` Mean, Why Under `events`, and What Is `limit_req_zone`?',
      questionQuote: {
        label: 'Your question:',
        text: "I didn't understand `worker_connections`—why `1024`, why inside `events {}`, and what purpose does `limit_req_zone` serve?",
      },
      shortAnswer:
        "`worker_connections 1024` caps how many **simultaneous open network sockets** one Nginx worker can hold (which belongs in `events {}`, matching classic Linux per-process file limits). `limit_req_zone` is completely separate: it tracks **requests per second from each IP** in RAM so bots cannot flood Express.",
      steps: [
        {
          stepNumber: 1,
          title: 'Socket Capacity (`worker_connections`) vs. IP Speed Limit (`limit_req_zone`)',
          target: 'Two Separate Limits',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Even though both settings talk about numbers and limits, they solve completely different problems at different layers:',
                '**1. `events { worker_connections 1024; }` (total chairs in the building):** This sets the maximum number of open TCP connections a single Nginx worker process can hold at the exact same moment. It sits inside `events {}` because socket handling happens below the HTTP layer. Remember that one proxied request uses **two** sockets (Browser ↔ Gateway and Gateway ↔ Server), so `1024` allows roughly 512 simultaneous proxied requests per worker.',
                '**2. `http { limit_req_zone ... }` (speed limit per visitor IP):** This allocates a small shared memory table (for example `10m`, enough for ~160,000 IP addresses) indexed by `$binary_remote_addr`. If an automated bot hammers `/api/todos` 100 times per second, Nginx drops the excess requests with HTTP `429 Too Many Requests` at the edge before Node or PostgreSQL spends CPU on them.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Map: Socket Capacity vs. Per-IP Rate Bucket',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q2-workers' }],
        },
      ],
    },
    {
      id: 'q3-image-split-tradeoff',
      eyebrow: 'Question 3 / Image Defaults & Architecture Trade-offs',
      navTitle: 'Q3. Image Defaults & 2-Container vs 1-Container Nginx',
      heading:
        'What Does `conf.d` Inherit From the Image, and Why Split `gateway` + `client` Into 2 Containers?',
      questionQuote: {
        label: 'Your question:',
        text: 'Does the Docker image already have `nginx.conf` or `conf.d`? And if Nginx only exposes static files cleanly, why are we teaching a 2-container (`gateway` + `client`) split—what are its pros, cons, and real use cases?',
      },
      shortAnswer:
        "`nginx:stable-alpine` ships **both** a default `/etc/nginx/nginx.conf` (which owns `events {}` and `http {}`) and a starter `/etc/nginx/conf.d/default.conf`. Splitting `gateway` and `client` isolates edge routing and TLS from React builds—though a single Nginx container holding both `./dist` and `proxy_pass` is a genuine simpler option for small solo apps.",
      steps: [
        {
          stepNumber: 1,
          title: 'What Already Comes Inside `nginx:stable-alpine`',
          target: 'Base Image Defaults',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'When Docker builds `FROM nginx:stable-alpine`, two config files already exist inside the image: `/etc/nginx/nginx.conf` (global worker/HTTP settings plus `include /etc/nginx/conf.d/*.conf;`) and `/etc/nginx/conf.d/default.conf` (the default "Welcome to nginx!" server). If you overwrite only `conf.d/default.conf`, your config inherits `events {}` and `http {}` from the image\'s `nginx.conf`.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Honest Trade-offs: 1 Nginx Container vs. 2 Containers (`gateway` + `client`)',
          target: 'Architecture Choice',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                '**Option 1 — One Nginx container (serves `./dist` and proxies `/api/`):** Simpler Docker Compose setup, one fewer network hop, and ~25 MB less RAM. The downside is coupling: whenever you change proxy timeouts, TLS settings, or security headers, you touch or rebuild the same container holding your React build.',
                '**Option 2 — Two containers (`gateway` + internal `client`):** Zero coupling. `gateway` rebuilds in under a second for any proxy, header, or certificate update without touching your React bundle, and `client` stays a plain static container (or can even be swapped later for Next.js SSR or S3/CDN without changing edge security). The cost is one extra container and one extra internal hop—which is the architecture our curriculum builds.',
              ],
            },
            {
              kind: 'table',
              id: 'q3-tradeoff-cap',
              caption: '1-Container Nginx vs. 2-Container Split (gateway + client)',
              headers: ['Design', 'Pros', 'Cons & Best Use Case'],
              rows: [
                {
                  rowHeader: '**1 Container** (Nginx serves `./dist` + proxies `/api/`)',
                  cells: [
                    'Simpler Compose, 1 fewer hop, ~25 MB less RAM.',
                    '**Con:** Editing proxy timeouts/TLS/security rules touches the React app container. Good for small solo apps.',
                  ],
                },
                {
                  rowHeader: '**2 Containers** (`gateway` + internal `client`)',
                  cells: [
                    '**Zero coupling:** Gateway rebuilds quickly without rebuilding React; easy to swap frontend hosting later.',
                    '**Con:** One extra service + internal hop. Standard for multi-service stacks and our course track.',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Visual Map: Base Image Files vs. 1- and 2-Container Setups',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q3-image-split' }],
        },
      ],
    },
    {
      id: 'q4-regex-dotfiles',
      eyebrow: 'Question 4 / Regex Security Rule',
      navTitle: 'Q4. How location ~ /\\. Catches .env',
      heading: 'Breaking Down `location ~ /\\.` Character by Character',
      questionQuote: {
        label: 'Your question:',
        text: 'I did not understand `location ~ /\\.` and how regex catches `.env` with this?',
      },
      shortAnswer:
        '`~` turns on regex mode, and `/\\.` literally means **"a slash `/` immediately followed by a literal dot `.`"** anywhere in the URL—catching `/.env`, `/.git/config`, and `/sub/.htaccess` while ignoring normal files like `/assets/app.js`.',
      steps: [
        {
          stepNumber: 1,
          title: 'Read the Symbols Left to Right',
          target: 'Regex Breakdown',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Read `location ~ /\\.` one piece at a time:',
              ],
              listType: 'ul',
              items: [
                '`~` tells Nginx to match this rule as a case-sensitive regular expression instead of a plain prefix.',
                '`/` looks for a forward slash anywhere in the URI path.',
                '`\\.` requires a **literal period** right after that slash. In regex, a plain `.` means "any single character," so the backslash `\\` escapes it to match only an actual dot.',
              ],
            },
            {
              kind: 'prose',
              paragraphs: [
                'Normal URLs like `/assets/app.js` have letters immediately after every slash (`/a...`), so they never match `/\\.`. Hidden Unix dotfiles like `/.env`, `/.git`, or `/sub/.htaccess` always start with a dot right after a slash—so `location ~ /\\. { deny all; }` blocks all of them at once.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Interactive Test: Paths Against `/\\.`',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q4-regex' }],
        },
      ],
    },
    {
      id: 'q5-longest-prefix-spa',
      eyebrow: 'Question 5 / Prefix Routing + SPA',
      navTitle: 'Q5. Longest Prefix Wins & React Routing',
      heading:
        'In "Longest Prefix Wins" (`/api/` vs `/`), How Do Frontend Routes End Up Showing the Right Page?',
      questionQuote: {
        label: 'Your question:',
        text: "When a route doesn't match `/api/`, does Nginx just serve `index.html`? With `/api/` (5 chars) vs `/` (1 char), how do other routes end up showing the user the right frontend screen?",
      },
      shortAnswer:
        "Yes—every non-API URL like `/todos/42` or `/login` matches only the 1-character `/` prefix, so Nginx sends it to `client`, which falls back to `index.html`. Once the browser loads `index.html` and your React bundle, **React reads the URL in Chrome's address bar and renders the matching screen**.",
      steps: [
        {
          stepNumber: 1,
          title: 'Trace 3 Real URLs Across Gateway, Client Nginx, and Browser React',
          target: 'Prefix + SPA Handoff',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Watch what happens step by step for three different requests hitting `gateway`:',
              ],
              listType: 'ol',
              items: [
                '**`/api/todos`:** Matches both `/api/` (5 chars) and `/` (1 char). Because Nginx picks the longest prefix match, `/api/` wins and forwards the request to `server:5000`, which returns JSON.',
                '**`/assets/index-abc.js`:** Does not start with `/api/`, so it matches `/` and goes to `client:80`. Inside `client`, `try_files $uri $uri/ /index.html;` finds the real file `/usr/share/nginx/html/assets/index-abc.js` and sends it back.',
                '**`/todos/42`:** Matches `/` and goes to `client:80`. There is no file or directory named `/todos/42` on disk, so `try_files` falls back to `/index.html` while keeping `/todos/42` in the browser\'s URL bar. React boots inside Chrome, sees `/todos/42`, and displays Todo #42.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Map: How `/` Serves Both Static Files and React Routes',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q5-spa-prefix' }],
        },
      ],
    },
    {
      id: 'q6-proxypass-slash',
      eyebrow: 'Question 6 / Confirming Your Prefix Math',
      navTitle: 'Q6. proxy_pass Slash & /api/xyz/todos Check',
      heading: 'Confirming Your `/xyz/` and `/api/xyz/todos` Examples',
      questionQuote: {
        label: 'Your deduction:',
        text: 'Adding `/` to `http://server:5000/` replaces the matched `location` prefix (so `location /xyz/` turns `/xyz/api/todos` into `/api/todos`). And `/api/xyz/todos` will never hit `location /xyz/`, right?',
      },
      shortAnswer:
        '**You nailed all three!** When `proxy_pass` includes any path (even just `/`), Nginx replaces the matched prefix at the *start* of the URL—so `/xyz/api/todos` becomes `/api/todos`, while `/api/xyz/todos` never matches `location /xyz/` because prefix rules always start from index 0.',
      steps: [
        {
          stepNumber: 1,
          title: 'Your Three Examples Verified',
          target: 'Prefix Substitution',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Your rule of thumb is completely accurate: a `proxy_pass` with **no** trailing slash (`http://server:5000;`) keeps the entire original path intact, whereas adding a trailing slash (`http://server:5000/;`) strips the matched `location` prefix off the front and replaces it with `/`. And because plain prefix `location` blocks only match from the beginning of the URI path, `/api/xyz/todos` starts with `/api/`, so it will never match `location /xyz/`.',
              ],
            },
            {
              kind: 'table',
              id: 'q6-cases-cap',
              caption: 'Verification of proxy_pass Trailing Slash and Prefix Anchoring',
              headers: ['Config + Incoming URI', 'Matches `/xyz/`?', 'Sent to `server:5000`'],
              rows: [
                {
                  rowHeader: '`location /api/` + `http://server:5000/;` + `/api/todos`',
                  cells: ['n/a (matches `/api/`)', '`/todos` (strips `/api/` → 404)'],
                },
                {
                  rowHeader: '`location /xyz/` + `http://server:5000/;` + `/xyz/api/todos`',
                  cells: ['Yes (starts with `/xyz/`)', '`/api/todos` (strips `/xyz/` → 200!)'],
                },
                {
                  rowHeader: '`location /xyz/` + `/api/xyz/todos`',
                  cells: ['**No!** Starts with `/api/`', 'Matches `/api/` or `/` instead'],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Test Your Three Examples Live',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q6-proxypass' }],
        },
      ],
    },
    {
      id: 'q7-forwarded-headers',
      eyebrow: 'Question 7 / Proxy Headers',
      navTitle: 'Q7. X-Forwarded-For & X-Forwarded-Proto',
      heading: 'What Do `X-Forwarded-For` and `X-Forwarded-Proto` Do?',
      questionQuote: {
        label: 'Your question:',
        text: 'What do `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` and `proxy_set_header X-Forwarded-Proto $scheme;` actually do?',
      },
      shortAnswer:
        "When `gateway` opens a fresh internal HTTP connection to `server:5000`, Express sees `gateway`'s container IP (`172.18.0.2`) and plain `http`—hiding who the real caller is. `X-Forwarded-For` passes along the **visitor's real IP**, and `X-Forwarded-Proto` records whether the visitor arrived over **`https` or `http`**.",
      steps: [
        {
          stepNumber: 1,
          title: 'What Each Header Does Line by Line',
          target: 'Header Breakdown',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Because `gateway` sits in the middle, Express only sees `gateway` talking to it over the private Docker network unless Nginx stamps these two notes onto the request:',
              ],
              listType: 'ul',
              items: [
                '**`X-Forwarded-For $proxy_add_x_forwarded_for`:** Keeps any prior `X-Forwarded-For` header and appends `$remote_addr` (the real IP of the visitor connected to Nginx). Without it, Express sees `172.18.0.2` for every single user, making IP logs or rate limiting useless.',
                '**`X-Forwarded-Proto $scheme`:** Sends `"https"` or `"http"`. Since HTTPS encryption ends at `gateway` and internal Docker traffic uses plain HTTP, Express needs this header to know the user actually visited over HTTPS (important for `Secure` cookies and redirect URLs).',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Map: What Express Sees With and Without Headers',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q7-forwarded' }],
        },
      ],
    },
    {
      id: 'q8-mcq-q2',
      eyebrow: 'Question 8 / MCQ #2 Walkthrough',
      navTitle: 'Q8. Brief on Question 2 in MCQ',
      heading: 'Why `gateway` Must Be Added to `compose.yaml` & `test-compose.yaml` (MCQ Question 2)',
      questionQuote: {
        label: 'MCQ Question 2:',
        text: '"Why should the new `gateway` container be added to `compose.yaml` and `test-compose.yaml` as well as `prod-compose.yaml`?"',
      },
      shortAnswer:
        "GitHub Actions runs Playwright tests against `test-compose.yaml`. If `gateway` is only in `prod-compose.yaml`, Playwright tests the old `vite preview` setup in CI—so a mistake in `gateway/nginx.conf` passes every CI check and crashes only after deploying to EC2.",
      steps: [
        {
          stepNumber: 1,
          title: 'Why Option A Is Right (and Why the Other Three Are Wrong)',
          target: 'Option Analysis',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Look at what each Compose file actually controls in your repository:',
              ],
              listType: 'ul',
              items: [
                '**Option A (Correct):** `test:e2e` boots `test-compose.yaml` and aims Playwright at `http://localhost:3000`. Adding `gateway` to both `compose.yaml` (local dev) and `test-compose.yaml` (CI) ensures every local check and PR test goes through the exact same Nginx proxy you ship to EC2.',
                '**Option B (False):** Building and pushing images to GHCR reads Dockerfiles, not Compose files.',
                '**Option C (False):** PostgreSQL inside `test-compose.yaml` only talks to Express (`server`), never Nginx.',
                '**Option D (False):** Docker runs its internal `127.0.0.11` DNS automatically per Compose network regardless of how many Compose files exist.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Map: Prod-Only Gateway vs. Full Pipeline Parity',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q8-compose-parity' }],
        },
      ],
    },
    {
      id: 'q9-cores-threads-1024',
      eyebrow: 'Question 9 / Hardware, OS Limits & Nginx Workers',
      navTitle: 'Q9. 1024, CPU Cores, Threads & Scaling',
      heading:
        'Why `1024`? Does It Split Across Cores, and How Do Cores, Threads & High-End CPUs Change Things?',
      questionQuote: {
        label: 'Your assumptions & questions:',
        text: 'Is `1024` a benchmarked Nginx/core limit? Do high-end CPUs handle a single HTTP request better (and is that why Threadripper/EPYC have huge core counts)? Do cores have threads (or more than 2)? And does `1024` sit on 1 core instead of splitting `512 + 512` across 2 CPUs—or do you set `worker_processes 1024`?',
      },
      shortAnswer:
        "`1024` is **not** a CPU power limit—it comes from Linux's classic default open-file limit (`ulimit -n 1024`), because every socket uses one file descriptor. You set `worker_processes auto;` (one process per core—**never** `1024`), and `worker_connections 1024` multiplies **per worker** (2 CPUs = `2 × 1024 = 2048` sockets, not `512 + 512`).",
      steps: [
        {
          stepNumber: 1,
          title: 'Where `1024` Actually Came From (and Why You Are Not Stuck With It)',
          target: 'ulimit -n',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                "In Unix and Linux, every open TCP connection takes one slot in a process's **file descriptor table**. Many Linux systems and containers ship with a classic default soft limit of `1024` open files per process (`ulimit -n`). Nginx's sample config picks `1024` simply so Nginx will never exceed the default OS limit and crash on startup—not because a CPU core runs out of power at 1,024 connections.",
                'An idle keep-alive HTTP connection uses only ~2–4 KB of RAM and nearly zero CPU. Once you raise the file limit (`ulimit -n`), a single modest CPU core can easily hold **10,000–50,000+ open connections**.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Fixing the `worker_processes` vs. `worker_connections` Confusion',
          target: 'Worker Multiplication',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Two similarly named directives at the top of `nginx.conf` do completely different things:',
              ],
              listType: 'ul',
              items: [
                '**`worker_processes auto;`** (top level): Launches **one Nginx worker OS process per CPU core/vCPU** (such as 1, 2, 8, or 64). Never set this to `1024`—that would spawn 1,024 OS processes fighting over your CPU.',
                '**`worker_connections 1024;`** (inside `events {}`): Applies **to each worker individually**, rather than dividing across cores. So 1 core gives `1 × 1024 = 1,024` connections, 2 cores give `2 × 1024 = 2,048`, and 16 cores give `16 × 1024 = 16,384`.',
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'High-End CPUs, Threadripper/EPYC, and Physical Cores vs. Hardware Threads',
          target: 'CPU Architecture',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                '**Does a faster core help a single HTTP request?** Yes—while an *idle* socket costs almost no CPU, active work like TLS handshakes, gzip compression, and routing finishes faster on a core with higher clock speed, larger cache, and modern hardware crypto instructions.',
                '**Why server chips like EPYC and Threadripper pack huge core counts:** Web traffic consists of thousands of *independent* users arriving at the same time. More cores let you run more Nginx workers, Node workers, database queries, and containers truly in parallel.',
                '**Cores vs. hardware threads (SMT):** A physical **core** is the real execution engine, while a **hardware thread** (Intel Hyper-Threading / AMD SMT) lets one core switch rapidly between instruction streams while one waits on RAM. Standard Ryzen/EPYC cores expose **2 threads/core**, specialized IBM **POWER9/POWER10** chips expose **4 or 8 threads/core**, and cloud ARM chips (like AWS **Graviton**) and Intel E-cores run **1 thread/core**.',
              ],
            },
          ],
        },
        {
          stepNumber: 4,
          title: 'Visual Map: Hardware & Nginx Worker Scaling',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q9-scaling' }],
        },
      ],
    },
    {
      id: 'q10-tls-detail',
      eyebrow: 'Question 10 / Cryptography & Edge Termination',
      navTitle: 'Q10. TLS in Detail: Handshake, Certs & Nginx',
      heading:
        'TLS in Detail: Handshake, Certificates, Asymmetric vs. Symmetric Keys & Gateway Termination',
      shortAnswer:
        '**TLS** (Transport Layer Security—the "S" in `https://`) encrypts traffic, blocks tampering, and proves your server owns `s3nsh1-dev.online`. During the handshake, slow **asymmetric keys + a CA-signed certificate** establish a **shared symmetric session key**, and Nginx uses that fast key for HTTP traffic—ending TLS at `gateway` so `client` and `server` talk plain internal HTTP.',
      steps: [
        {
          stepNumber: 1,
          title: 'The Three Jobs TLS Performs',
          target: 'Security Guarantees',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'TLS protects every HTTPS visit in three distinct ways: **encryption** hides Todo items, tokens, and passwords from Wi-Fi networks and ISPs; **integrity checks** reject any packet modified in transit; and **identity verification** uses a certificate signed by a trusted **Certificate Authority (CA)** like Let\'s Encrypt to prove `3.7.136.55` really owns `s3nsh1-dev.online`. (Self-signed certs encrypt data too, but browsers warn visitors because no trusted CA vouched for them.)',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Why TLS Combines Asymmetric and Symmetric Cryptography',
          target: 'Handshake + Session Key',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'TLS uses two different styles of encryption because each solves half the problem:',
                '**1. The Handshake (Asymmetric crypto, once per connection):** Your server sends its public certificate chain (`fullchain.pem`) and signs the handshake using its secret **private key** (`privkey.pem`, which never leaves EC2). Both sides combine temporary ECDHE key shares to compute the exact same **shared session key** without ever transmitting that key across the network. In **TLS 1.3**, this finishes in one round trip (vs. two in TLS 1.2).',
                '**2. Actual HTTP Traffic (Symmetric crypto, fast):** Once both sides have that shared session key, every `GET /api/todos` and response is encrypted using fast symmetric ciphers (AES-GCM or ChaCha20) accelerated by CPU hardware instructions.',
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: "TLS Termination at `gateway` + Let's Encrypt ACME",
          target: 'Stage 6 Preview',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                "`gateway` listens for HTTPS on port `443`, decrypts incoming requests using its mounted certificate and private key, attaches `X-Forwarded-Proto: https`, and forwards plain HTTP over Docker's private network to `client:80` and `server:5000`. To earn the certificate automatically, **Certbot** proves domain control by placing a temporary challenge file under `/.well-known/acme-challenge/<token>` that Let's Encrypt fetches over port `80`.",
              ],
            },
            {
              kind: 'code',
              filename: 'Stage 6 gateway TLS server block preview',
              language: 'nginx',
              code: `server {
    listen 443 ssl;
    server_name s3nsh1-dev.online;

    ssl_certificate     /etc/letsencrypt/live/s3nsh1-dev.online/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/s3nsh1-dev.online/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
}`,
            },
          ],
        },
        {
          stepNumber: 4,
          title: 'Visual Map: Inside TLS 1.3, Gateway Termination & ACME',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q10-tls' }],
        },
      ],
    },
    {
      id: 'q11-stage1-vs-stage2',
      eyebrow: 'Question 11 / Repo State & Transition',
      navTitle: 'Q11. Why No Nginx Exists in Repo Yet (Stage 1 vs. 2)',
      heading: 'Why Does `docker-beginner-simulation` Have No Nginx Files Yet, and What Changed Between Stage 1 and Stage 2?',
      questionQuote: {
        label: 'Your observation:',
        text: 'I checked my `docker-beginner-simulation` folder and saw no Nginx file or `gateway` directory anywhere. Why does Stage 2 talk like Nginx is part of the picture when Stage 1 did not create any Nginx files?',
      },
      shortAnswer:
        'You checked correctly: **there is no Nginx or `gateway/` folder in `docker-beginner-simulation` yet**. Stage 1 only studied your current 2-container setup and learned Nginx mechanics on paper; **Stage 2** is where you actually create `gateway/nginx.conf`, `gateway/Dockerfile`, and `client/nginx.conf`.',
      steps: [
        {
          stepNumber: 1,
          title: 'What Exists Right Now vs. What Stage 2 Builds',
          target: 'Stage 1 → Stage 2 Transition',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Right now, `docker-beginner-simulation` contains `client/`, `server/`, `compose.yaml`, `test-compose.yaml`, and `prod-compose.yaml`—with **no `gateway/` folder and no `nginx.conf`** anywhere inside `client/` or `server/`.',
                'In **Stage 1**, the goal was purely inspection and concept-building: you saw how `client` was running Node + `vite preview` as both the static frontend server and the `/api` proxy, and learned how Nginx `location` blocks and `proxy_pass` work before touching code.',
                'In **Stage 2** (Topics 1–5 of the Lessons page), you finally build that separation into Docker: you create `gateway/` (`Dockerfile` + `nginx.conf`), replace `vite preview` inside `client/` with a small static `client/nginx.conf`, keep `server/` as your Express API container, and update all three Compose files so only `gateway` opens a host port.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'q12-client-vs-gateway-flow',
      eyebrow: 'Question 12 / Container Flow Check',
      navTitle: 'Q12. Client Nginx → Backend Nginx vs. Gateway First',
      heading: 'Evaluating Your Idea: `Client Nginx → Backend Nginx → Express` vs. `Gateway Nginx` at the Front Door',
      questionQuote: {
        label: 'Your proposed architecture:',
        text: 'Client Nginx serves static assets on port 80/443. When someone fetches todos, Client Nginx proxies `/api/alltodos` to `http://localhost:5000` on an internal Backend Nginx gateway, which adds headers/logs and forwards to Express → DB. Where is this right and where is the flaw?',
      },
      shortAnswer:
        'You were **90% right**—especially that the backend needs two separate containers (Nginx + Express) because Nginx cannot run Express code, and that nothing should touch Express except Nginx. The **only flip** is putting the Gateway Nginx **at the front door** instead of behind `Client Nginx` (plus using Docker service names instead of `localhost`).',
      steps: [
        {
          stepNumber: 1,
          title: 'What You Got Right About Backend Separation',
          target: 'Valid Instincts',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'First, your guess about needing **two** containers on the backend side (an Nginx proxy and the Express app) instead of just Nginx is completely right. Nginx serves static files and forwards HTTP traffic, but it cannot execute Express routes or run PostgreSQL queries—so Express stays in its own Node container.',
                'Second, keeping Express hidden inside Docker\'s private network so only Nginx talks to it—and having Nginx add caller headers (`X-Real-IP`, `X-Forwarded-For`), write logs, and handle load balancing—is exactly how real production teams run Express.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Three Exact Flaws in Chaining `Client Nginx → Backend Nginx → Express`',
          target: 'Flow Corrections',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Tracing your exact chain reveals three concrete issues:',
              ],
              listType: 'ol',
              items: [
                '**`http://localhost:5000` inside `client` points back to `client` itself:** Inside any Docker container, `localhost` always means *that exact container*, never another container on the Compose network. To talk to another container, Nginx must use its Compose service name—such as `http://server:5000`.',
                '**Nginx does not inspect React code on click, and putting `Client Nginx` first hides the visitor\'s IP:** Once Chrome loads `index.html`, React runs inside the user\'s browser. When the user clicks "Fetch todos," Chrome fires `fetch("/api/todos")` back to the same public address on port `80`/`443`. If `Client Nginx` sits on `80`/`443` and forwards `/api/` to a second `Backend Nginx`, that second Nginx will see `Client Nginx`\'s internal Docker IP instead of the visitor\'s real IP unless you configure proxy headers on `Client Nginx` too.',
                '**Chaining `Client Nginx → Backend Nginx` does the proxy job twice:** Whichever Nginx sits on port `80`/`443` receives *both* page loads (`/`) and API calls (`/api/*`). If `Client Nginx` owns port `80`/`443`, it is already forced to act as a reverse proxy for `/api/`—making the second Nginx behind it an unnecessary extra hop.',
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'The Clean Flip: Put `Gateway Nginx` at the Front Door',
          target: '1-Nginx vs. 2-Nginx',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                'Think of Docker\'s internal network as a locked hallway. Only `gateway` opens a street door on port `80` or `443`. When Chrome asks for `/`, `gateway` passes the request down the hallway to `http://client:80` (a minimal static Nginx serving `dist/`). When React inside Chrome fires `fetch("/api/todos")`, Chrome hits `gateway` again; `gateway` adds real IP headers, logs the request, and forwards it down the hallway to `http://server:5000` (Express → PostgreSQL).',
                'This leaves you with two clean options in real projects—neither of which chains two proxies in a row: a **1-Nginx setup** (one Nginx on `80`/`443` serves static React files for `/` and forwards `/api/` directly to `server:5000`) or a **2-Nginx `gateway` setup** (`gateway` owns `80`/`443` and routes `/` → private `client:80` and `/api/` → private `server:5000`).',
              ],
            },
          ],
        },
      ],
    },
  ],
};
