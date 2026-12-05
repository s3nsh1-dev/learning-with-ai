import type { LessonConfig } from '../types';

export const DISPOSABLE_QA_LESSON: LessonConfig = {
  storageKey: 'learning-ai:reverse-proxy:disposable-qa-s01',
  sidebarStorageKey: 'learning_disposable_sidebar_collapsed',
  documentTitle: 'Reverse Proxy Q&A Scratchpad — 11 Visual Answers',
  sidebarTitle: 'Stage 1 Deep-Dive Answers',
  sidebarProgressLabel: 'REVIEWED',
  sidebarToggleText: 'Questions',
  navAriaLabel: 'Questions',
  completeLabelPending: 'Mark Question Reviewed',
  completeLabelDone: 'Reviewed ✓',
  nextButtonLabel: 'Next Question',
  numberZeroBased: true,
  heroTitle: 'Reverse Proxy & Nginx Mechanics: Your 11 Questions Answered',
  heroLead:
    'Direct answers to your exact mental models, misconceptions, and MCQ #2—grounded in `docker-beginner-simulation`.',
  glossaryTitle: 'Q&A Plain-English Glossary',
  glossary: [
    {
      term: 'URI',
      definition: 'The path and query string after the domain name (e.g., `/api/todos?done=true`).',
    },
    {
      term: 'DNS',
      definition:
        'Internet phonebook translating domain names like `s3nsh1-dev.online` into server IPs like `3.7.136.55`.',
    },
    {
      term: 'Event Loop',
      definition:
        'Linux kernel notification model where Nginx sleeps until a network socket sends or receives bytes—no polling loop.',
    },
    {
      term: 'Regex (`~`)',
      definition:
        'Pattern-matching syntax for URLs; `\\.` matches a literal dot rather than "any character".',
    },
    {
      term: 'SPA (Single-Page App)',
      definition:
        'Browser-side JavaScript app (React) that reads `window.location.pathname` and swaps views without reloading HTML.',
    },
    {
      term: 'X-Forwarded-For / Proto',
      definition:
        'HTTP headers added by a reverse proxy so backends know the real visitor IP and whether they used HTTPS.',
    },
    {
      term: 'File Descriptor (`ulimit -n`)',
      definition:
        'OS-level table slot for every open file or TCP socket; Linux containers often default to `1024` per process.',
    },
    {
      term: 'SMT / Hyper-Threading',
      definition:
        'Hardware feature letting one physical CPU core run 2 (or 4/8) instruction threads concurrently while one thread waits on memory.',
    },
    {
      term: 'TLS (Transport Layer Security)',
      definition:
        'Cryptographic protocol (replacing old SSL) providing HTTPS encryption, tamper detection, and server identity verification.',
    },
    {
      term: 'Asymmetric vs. Symmetric Keys',
      definition:
        'Public/private key pairs prove identity during the TLS handshake; one fast shared symmetric key then encrypts all HTTP traffic.',
    },
    {
      term: "Certificate Authority (CA) / Let's Encrypt",
      definition:
        'Trusted third party whose digital signature on a server certificate tells browsers the domain owner is genuine.',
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
        "A **URI** is the path + query after your domain (e.g., `/api/todos?done=true`). Your overall picture is **90% right**—just tweak three details: DNS *looks up* the IP (no redirect), Nginx runs an *event loop* rather than looping files, and React routes run inside the *user's browser* after Nginx hands over `index.html`.",
      steps: [
        {
          stepNumber: 1,
          title: 'What you got right vs. 3 small tweaks',
          target: 'Mental Model Check',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**Right:** Traffic lands on EC2 port `443`, Nginx filters requests, serves static files or forwards API calls.',
                '**Tweak 1 — DNS lookup, not redirect:** Hostinger DNS tells the browser `s3nsh1-dev.online` = `3.7.136.55`; the browser connects directly to `3.7.136.55:443`.',
                '**Tweak 2 — Event-driven, not a file loop:** Nginx sleeps on socket `443` until the Linux kernel wakes it with incoming bytes, matches one rule, and responds.',
                "**Tweak 3 — Nginx doesn't know React routes:** Nginx only checks files on disk (`./dist`). For `/todos/42`, Nginx hands back `index.html`; then React JS inside Chrome reads `/todos/42` and draws the screen.",
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Visual Check: URL vs. URI & Full Flow',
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
        "For a dedicated single-app Docker `gateway`, editing `nginx.conf` directly **is** cleaner and clearer! `conf.d/*.conf` was designed for traditional servers hosting multiple apps so you can drop in `blog.conf` or `shop.conf` without overwriting Nginx's global plumbing.",
      steps: [
        {
          stepNumber: 1,
          title: 'When each style wins',
          target: 'Config Layout',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**One full `gateway/nginx.conf` (Best for our Gateway):** You own the whole file from `events {}` to `location {}`—nothing is hidden inside the base Docker image.',
                "**`conf.d/default.conf` drop-in (Best for tiny static `client` or multi-app VMs):** Keeps Nginx's built-in `mime.types`, `worker_processes`, and logging setup untouched while replacing just the default virtual host.",
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Comparison: Multi-Site Drop-In vs. Single-File Gateway',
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
        "`worker_connections 1024` caps how many **simultaneous open network sockets** one Nginx worker handles inside Linux's event loop (so it sits under `events {}`, and `1024` matches classic OS per-process socket limits). `limit_req_zone` is unrelated: it allocates shared RAM to throttle **requests per second from one IP** so bots can't flood Express.",
      steps: [
        {
          stepNumber: 1,
          title: 'Two completely different limits',
          target: 'Sockets vs. Request Rate',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**`events { worker_connections 1024; }` (Total chairs in the building):** Runs at the OS socket layer before HTTP parsing. Note: 1 proxied API call uses **2 sockets** (Browser↔Gateway + Gateway↔Server), so `1024` handles ~512 simultaneous proxied requests per worker process.',
                '**`http { limit_req_zone ... }` (Speed limit per visitor IP):** Creates a small RAM table (e.g., `10m` = ~160,000 IPs) keyed by `$binary_remote_addr`. If a scanner hammers `/api/` at 100 req/s, Nginx drops the excess with `429` before Node/Postgres gets crushed.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Mechanism: Socket Capacity vs. Per-IP Rate Bucket',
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
        "`nginx:stable-alpine` ships **both** a default `/etc/nginx/nginx.conf` (which owns `events {}` and `http {}`) and a starter `/etc/nginx/conf.d/default.conf`. Splitting `gateway` and `client` isolates edge rules/TLS from React builds—though a 1-container Nginx (holding both `./dist` and `proxy_pass`) is a genuine simpler alternative for solo apps.",
      steps: [
        {
          stepNumber: 1,
          title: '1. What comes inside `nginx:stable-alpine`',
          target: 'Base Image Defaults',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                "When Docker builds `FROM nginx:stable-alpine`, two files already exist inside the container: `/etc/nginx/nginx.conf` (global settings + `include /etc/nginx/conf.d/*.conf;`) and `/etc/nginx/conf.d/default.conf` (default \"Welcome to nginx!\" page). Copying your config over `conf.d/default.conf` replaces only that inner `server {}` while inheriting `events {}` and `http {}` from the image's `nginx.conf`.",
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: '2. Honest Pros & Cons: 1 Nginx vs. 2 Nginx Containers',
          target: 'Comparison Table',
          blocks: [
            {
              kind: 'table',
              id: 'q3-tradeoff-cap',
              caption: '1-Container Nginx vs. 2-Container Split (gateway + client)',
              headers: ['Design', 'Pros', 'Cons & Best Use Case'],
              rows: [
                {
                  rowHeader: '**1 Container** (Nginx serves `./dist` + proxies `/api/`)',
                  cells: [
                    'Simpler Compose, 1 fewer hop, ~25MB less RAM.',
                    '**Con:** Editing proxy timeouts/TLS/security rules rebuilds or touches the React app container. Best for small static SPAs.',
                  ],
                },
                {
                  rowHeader: '**2 Containers** (`gateway` + internal `client`)',
                  cells: [
                    '**Zero coupling:** Gateway rebuilds in 0.4s with zero Vite/Node rebuild; frontend can swap to Next.js SSR or S3/CDN without changing edge security.',
                    '**Con:** One extra service + internal hop. Standard in multi-service teams and our course track.',
                  ],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: 'Base Image Files vs. 1- vs. 2-Container Lifecycle',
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
          title: 'Read the 5 symbols left to right',
          target: 'Regex Breakdown',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '`~` → "Match this pattern as a case-sensitive regular expression."',
                '`/` → "Find a forward slash in the URI path."',
                '`\\.` → "Followed immediately by a **literal dot**." (In regex, unescaped `.` means *any character*—the backslash `\\` escapes it so it only matches an actual period!)',
              ],
              paragraphs: [
                'Because normal URLs like `/assets/app.js` have letters right after every slash (`/a...`), they do **not** match `/\\.`. Hidden Unix dotfiles always start with a dot right after a slash (`/.env`, `/.git`).',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Regex Scanner: Test Paths Against `/\\.`',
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
        "Yes—every non-API URL like `/todos/42` or `/login` matches only the 1-character `/` prefix, so Nginx sends it to `client`, which falls back to `index.html`. Once the browser loads `index.html` and its React bundle, **React reads the URL in your browser's address bar and renders the matching screen**!",
      steps: [
        {
          stepNumber: 1,
          title: '3 URLs, 2 servers, 1 browser',
          target: 'Prefix + SPA Handoff',
          blocks: [
            {
              kind: 'prose',
              listType: 'ol',
              items: [
                '**`/api/todos`:** Matches both `/api/` (5 chars) and `/` (1 char). Longest prefix wins → goes to `server:5000` (JSON).',
                '**`/assets/index-abc.js`:** Matches `/` → goes to `client:80` → `try_files $uri` finds the real JS file in `./dist` and serves it.',
                '**`/todos/42` (no file on disk):** Matches `/` → goes to `client:80` → `try_files` sees no file/folder named `/todos/42`, so it returns `/index.html` (keeping `/todos/42` in the browser URL!). React boots and renders the Todo #42 view.',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Trace: How `/` Serves Both Static Assets & React Pages',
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
        '**You nailed all three!** When `proxy_pass` ends with a URI (even `/`), Nginx replaces the matched prefix at the *start* of the request path—so `/xyz/api/todos` becomes `/api/todos`, while `/api/xyz/todos` never matches `location /xyz/` because prefix matches always anchor at index 0 (`^`).',
      steps: [
        {
          stepNumber: 1,
          title: 'Your 3 cases verified',
          target: 'Prefix Substitution Table',
          blocks: [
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
                  cells: ['**No!** Starts with `/api/`', 'Falls to `/api/` or `/` instead'],
                },
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Test Your 3 Examples Live',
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
        "When `gateway` opens a fresh internal HTTP connection to `server:5000`, Express sees `gateway`'s IP (`172.18.0.2`) and plain `http`—hiding who the visitor really is. `X-Forwarded-For` stamps the **visitor's real IP**, and `X-Forwarded-Proto` stamps whether the visitor arrived over **`https` or `http`**.",
      steps: [
        {
          stepNumber: 1,
          title: 'Line by line',
          target: 'Header Breakdown',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**`X-Forwarded-For $proxy_add_x_forwarded_for`:** Keeps any existing IP chain and appends `$remote_addr` (the visitor IP connecting to Nginx). Without it, Express sees only `172.18.0.2`—so logs and IP bans would punish your own gateway!',
                '**`X-Forwarded-Proto $scheme`:** Sends `"https"` or `"http"`. Since TLS ends at `gateway` and internal Docker traffic uses plain HTTP, Express needs this header to know the user actually used HTTPS (needed for `Secure` cookies and HTTPS redirect URLs).',
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'Effect on Express: Without vs. With Headers',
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
        "Your GitHub Actions CI runs Playwright E2E tests against `test-compose.yaml`. If `gateway` only exists in `prod-compose.yaml`, then Playwright tests the old `vite preview` container in CI—so any typo or trailing-slash bug in `gateway/nginx.conf` passes every check and crashes only after hitting EC2!",
      steps: [
        {
          stepNumber: 1,
          title: 'Why Option A is right (and why B/C/D are wrong)',
          target: 'Option Analysis',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                "**Option A (Correct):** `package.json`'s `test:e2e` boots `test-compose.yaml` and runs Playwright against `http://localhost:3000`. Putting `gateway` in `compose.yaml` (dev) and `test-compose.yaml` (CI) guarantees your local browser and CI tests go through the exact same Nginx proxy as EC2.",
                "**Option B (False):** GHCR image builds don't read Compose files or require matching names across them.",
                '**Option C (False):** Postgres inside `test-compose.yaml` only talks to Express, never Nginx.',
                "**Option D (False):** Docker starts `127.0.0.11` automatically per Compose network—it doesn't count files.",
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: 'CI Pipeline Parity: Prod-Only Gateway vs. Full Parity',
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
        "`1024` is **not** a CPU power limit—it comes from Linux's classic default open-file limit (`ulimit -n 1024`), because every socket is a file descriptor. You set `worker_processes auto;` (one process per core—**never** `1024`!), and `worker_connections 1024` multiplies **per worker** (2 CPUs = `2 × 1024 = 2048` total sockets, not `512 + 512`).",
      steps: [
        {
          stepNumber: 1,
          title: '1. Where `1024` actually came from (and whether you must keep it)',
          target: 'ulimit -n',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                "In Unix/Linux, every TCP socket takes one slot in a process's **file descriptor table**. Many Linux distros and containers historically ship with a default soft limit of `1024` open files per process (`ulimit -n`). The Nginx sample config chose `1024` simply so Nginx won't crash out of the box—not because a CPU core maxes out at 1,024!",
                "**You do NOT have to stay at 1024:** An idle HTTP keep-alive connection uses ~2–4 KB of RAM and almost zero CPU. Once you raise the container's file limit (`ulimit -n`), even a modest CPU core can easily hold **10,000–50,000+ connections**.",
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: '2. Fixing the `worker_processes` vs. `worker_connections` trap',
          target: 'Worker Multiplication',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**`worker_processes auto;`** (top of `nginx.conf`): Spawns **1 Nginx worker OS process per CPU core/vCPU** (e.g., 1, 2, 8, or 64—never `1024`, which would spawn 1,024 competing processes!).',
                '**`worker_connections 1024;`** (inside `events {}`): Applies **per worker**, NOT divided across cores. So 1 core = `1 × 1024 = 1,024`; 2 cores = `2 × 1024 = 2,048`; 16 cores = `16 × 1024 = 16,384`!',
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: '3. High-end vs. low-end CPUs, Threadripper/EPYC, and Cores vs. Threads',
          target: 'CPU Architecture',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**Single-core speed DOES matter for active work:** An idle socket uses almost no CPU, but when a user hits TLS handshake, `gzip`, or heavy routing, a stronger core (higher clock, bigger cache, modern AES/SHA crypto instructions) finishes each request much faster.',
                '**Why Threadripper / EPYC pack massive cores:** Web servers handle thousands of *independent* users simultaneously—not one single game loop. More cores let you run more Nginx workers, Node API workers, Postgres queries, and Docker containers in parallel at the same time.',
                '**Physical cores vs. hardware threads (SMT):** A **core** is the real silicon execution engine; a **hardware thread** (Intel Hyper-Threading / AMD SMT) is a virtual slot letting one core juggle 2 instruction streams when one pauses waiting on RAM. Standard x86 Ryzen/EPYC cores have **2 threads/core**, specialized chips like **IBM POWER9/10** have **4 or 8 threads/core**, while cloud ARM chips (AWS **Graviton**) and Intel E-cores use **1 thread/core**. Higher-end CPUs have both stronger cores and more of them.',
              ],
            },
          ],
        },
        {
          stepNumber: 4,
          title: 'Hardware & Nginx Scaling Visualizer',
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
        '**TLS** (Transport Layer Security—the "S" in `https://`) encrypts HTTP bytes, blocks tampering, and proves your server owns `s3nsh1-dev.online`. During the handshake, slow **asymmetric keys + a CA-signed certificate** agree on a **shared symmetric session key**, and Nginx then uses that fast key to encrypt all traffic—ending TLS at `gateway` so `client` and `server` stay plain internal HTTP.',
      steps: [
        {
          stepNumber: 1,
          title: '1. What TLS actually guarantees (3 jobs)',
          target: 'Security Guarantees',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**Encryption (Privacy):** Public Wi-Fi, ISPs, and hops before EC2 see random ciphertext instead of Todo data, tokens, or passwords.',
                '**Integrity (Tamper check):** Every encrypted record carries an authentication tag (AEAD)—flipping 1 bit in transit breaks verification immediately.',
                "**Identity (Authentication):** A certificate signed by a trusted **Certificate Authority (CA)** like Let's Encrypt proves `3.7.136.55` truly controls `s3nsh1-dev.online`. (Self-signed certs—like your Nana exercise—encrypt data, but browsers show a warning because no CA vouched for them.)",
              ],
            },
          ],
        },
        {
          stepNumber: 2,
          title: '2. Why TLS uses BOTH asymmetric and symmetric crypto',
          target: 'Handshake + Session Encryption',
          blocks: [
            {
              kind: 'prose',
              listType: 'ul',
              items: [
                '**Step A — Handshake (Asymmetric + ECDHE, once per connection):** Server sends its public certificate chain (`fullchain.pem`) and signs the handshake using its secret **private key** (`privkey.pem`—never leaves EC2!). Both sides mix ephemeral ECDHE key shares to derive the exact same **shared session key** without ever sending that key over the wire. In **TLS 1.3**, this takes just **1 round trip (1-RTT)** (vs. 2-RTT in TLS 1.2).',
                '**Step B — HTTP Traffic (Symmetric AES-GCM / ChaCha20, super fast):** Every `GET /api/todos` and response is encrypted with that shared symmetric key using hardware CPU instructions.',
              ],
            },
          ],
        },
        {
          stepNumber: 3,
          title: "3. TLS Termination at `gateway` + Let's Encrypt ACME",
          target: 'Stage 6 Preview',
          blocks: [
            {
              kind: 'prose',
              paragraphs: [
                "`gateway` accepts HTTPS on `:443`, decrypts the request using its mounted cert + key, adds `X-Forwarded-Proto: https`, and forwards plain HTTP over the private Docker network to `client:80` and `server:5000`. To earn the cert, **Certbot** proves domain ownership (ACME HTTP-01) by placing a random challenge file at `/.well-known/acme-challenge/<token>` that Let's Encrypt fetches over port `80`.",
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
          title: 'Mechanism: Inside TLS 1.3, Gateway Termination & ACME',
          target: 'Interactive Diagram',
          blocks: [{ kind: 'diagram', diagramId: 'q10-tls' }],
        },
      ],
    },
  ],
};
