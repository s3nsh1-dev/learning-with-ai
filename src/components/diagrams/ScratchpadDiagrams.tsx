import { useId, useState } from 'react';
import { DiagramCard } from './DiagramCard';
import { SvgArrowMarkers, SvgCanvas, SvgNodeBox, useSvgPalette } from './SvgPrimitives';

export function Q0UriDiagram() {
  const [mode, setMode] = useState('uri');
  const p = useSvgPalette();
  const flow = mode === 'flow';

  const caption = flow
    ? '**Event-driven handoff:** DNS resolves the IP, Nginx wakes on port `443`, serves `index.html` for unknown paths, and React handles routes in the browser.'
    : '**URI = Path + Query:** When a browser hits `https://s3nsh1-dev.online/api/todos?done=true`, Nginx routes on `/api/todos`.';

  return (
    <DiagramCard
      title="Visual Check: URL vs. URI & Full Flow"
      modes={[
        { key: 'uri', label: '1. URL vs. URI Parts' },
        { key: 'flow', label: '2. Domain → :443 → React' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 270" ariaLabel="Anatomy of a URL and URI versus full request path to port 443 and React">
        {!flow ? (
          <g>
            <text x={410} y={34} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.textPrimary}>
              Full URL: https://s3nsh1-dev.online/api/todos?done=true
            </text>
            <SvgNodeBox x={28} y={65} width={115} height={68} tone="edge" rx={8} />
            <text x={85} y={96} textAnchor="middle" fontSize={14} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.edge.text}>https://</text>
            <text x={85} y={118} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Scheme (:443)</text>

            <SvgNodeBox x={155} y={65} width={245} height={68} tone="static" rx={8} />
            <text x={277} y={96} textAnchor="middle" fontSize={14} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.static.text}>s3nsh1-dev.online</text>
            <text x={277} y={118} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Host (DNS → 3.7.136.55)</text>

            <SvgNodeBox x={414} y={55} width={378} height={88} tone="proxy" rx={9} strokeWidth={2.5} />
            <text x={603} y={95} textAnchor="middle" fontSize={15} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.proxy.text}>/api/todos?done=true</text>
            <text x={603} y={122} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>← THIS PART IS THE URI (what Nginx matches!)</text>

            <SvgNodeBox x={28} y={172} width={764} height={72} plain rx={8} strokeWidth={1.5} />
            <text x={410} y={198} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>
              What Nginx variables give you inside nginx.conf:
            </text>
            <text x={410} y={224} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.semantic.proxy.text}>
              $host = s3nsh1-dev.online   |   $uri = /api/todos   |   $request_uri = /api/todos?done=true
            </text>
          </g>
        ) : (
          <g>
            <SvgNodeBox x={20} y={45} width={160} height={84} tone="edge" rx={8} />
            <text x={100} y={78} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.edge.text}>1. Browser</text>
            <text x={100} y={100} textAnchor="middle" fontSize={11} fill={p.textSecondary}>DNS: → 3.7.136.55</text>

            <path d="M 180 87 L 235 87" stroke={p.semantic.edge.main} strokeWidth={2} />
            <text x={207} y={76} textAnchor="middle" fontSize={10.5} fill={p.semantic.edge.text}>:443</text>

            <SvgNodeBox x={235} y={34} width={250} height={114} tone="proxy" rx={9} />
            <text x={360} y={64} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>2. Nginx Event Loop (:443)</text>
            <text x={360} y={88} textAnchor="middle" fontSize={11} fill={p.textPrimary}>Sleeps until socket wakes it</text>
            <text x={360} y={108} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Matches URI /todos/42 → client</text>
            <text x={360} y={128} textAnchor="middle" fontSize={11} fill={p.semantic.static.text}>Returns index.html + app.js</text>

            <path d="M 485 87 L 545 87" stroke={p.semantic.static.main} strokeWidth={2} />

            <SvgNodeBox x={545} y={45} width={255} height={84} tone="static" rx={8} />
            <text x={672} y={76} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.static.text}>3. React in Browser</text>
            <text x={672} y={98} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Reads /todos/42 locally & renders UI</text>

            <SvgNodeBox x={20} y={176} width={780} height={66} plain rx={8} strokeWidth={1.5} />
            <text x={410} y={203} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>
              Key correction: Nginx never understands React components—React runs only after Nginx delivers index.html + JS.
            </text>
            <text x={410} y={225} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
              API calls from React (fetch(&apos;/api/todos&apos;)) then hit Nginx :443 again and get routed to server:5000.
            </text>
          </g>
        )}
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q1ConfdDiagram() {
  const [mode, setMode] = useState('dropin');
  const p = useSvgPalette();
  const single = mode === 'single';

  const caption = single
    ? '**Single-file `gateway/nginx.conf`:** Ideal for a dedicated reverse proxy container—every rule is explicit in one place.'
    : '**Modular hosts:** On a shared VM running multiple domains, separate `conf.d/*.conf` files let you add or remove one site without touching `nginx.conf`.';

  return (
    <DiagramCard
      title="Comparison: Multi-Site Drop-In vs. Single-File Gateway"
      modes={[
        { key: 'dropin', label: 'Multi-Site conf.d/' },
        { key: 'single', label: 'Docker Gateway nginx.conf' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 250" ariaLabel="Comparison between modular conf.d files and single nginx.conf file">
        <SvgNodeBox x={20} y={20} width={780} height={210} plain rx={9} strokeWidth={1.5} />
        <text x={40} y={48} fontSize={13} fontWeight={700} fontFamily={p.fontMono} fill={p.semantic.proxy.text}>
          {single
            ? 'gateway/nginx.conf (Owns the entire config in one clean file — best for Docker gateways)'
            : '/etc/nginx/nginx.conf (Base image global settings + include conf.d/*.conf)'}
        </text>

        <SvgNodeBox x={45} y={72} width={230} height={132} tone="edge" rx={8} strokeWidth={1.5} />
        <text x={160} y={102} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.edge.text}>
          {single ? 'events { ... }' : 'conf.d/todo.conf'}
        </text>
        <text x={160} y={130} textAnchor="middle" fontSize={11} fill={p.textPrimary}>
          {single ? 'worker_connections 1024' : 'server { s3nsh1-dev.online }'}
        </text>
        <text x={160} y={154} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {single ? 'Visible at top of file' : 'Delete file = remove site'}
        </text>

        <SvgNodeBox x={295} y={72} width={230} height={132} tone="static" rx={8} strokeWidth={1.5} />
        <text x={410} y={102} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.static.text}>
          {single ? 'http { ... }' : 'conf.d/blog.conf'}
        </text>
        <text x={410} y={130} textAnchor="middle" fontSize={11} fill={p.textPrimary}>
          {single ? 'upstreams, gzip, limit_req' : 'server { blog.example.com }'}
        </text>
        <text x={410} y={154} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {single ? 'No hidden defaults' : 'Independent team file'}
        </text>

        <SvgNodeBox x={545} y={72} width={230} height={132} tone="api" rx={8} strokeWidth={1.5} />
        <text x={660} y={102} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.api.text}>
          {single ? 'server { location / }' : 'conf.d/admin.conf'}
        </text>
        <text x={660} y={130} textAnchor="middle" fontSize={11} fill={p.textPrimary}>
          {single ? '/api/ → server, / → client' : 'server { admin.internal }'}
        </text>
        <text x={660} y={154} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {single ? 'Single file to maintain' : 'Zero merge conflicts'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q2WorkersDiagram() {
  const [mode, setMode] = useState('sockets');
  const p = useSvgPalette();
  const rl = mode === 'ratelimit';

  const caption = rl
    ? '**`limit_req_zone`:** Tracks request speed per IP in shared RAM so scraper spikes get `429` without starving normal users or Express.'
    : '**`worker_connections 1024`:** Configures how many open sockets the OS event loop handles per worker process—it has nothing to do with rate limiting individual users.';

  return (
    <DiagramCard
      title="Mechanism: Socket Capacity vs. Per-IP Rate Bucket"
      modes={[
        { key: 'sockets', label: '1. worker_connections 1024' },
        { key: 'ratelimit', label: '2. limit_req_zone' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 265" ariaLabel="Worker connections socket cap versus limit_req_zone per-IP rate limiting">
        {!rl ? (
          <g>
            <SvgNodeBox x={24} y={34} width={230} height={190} tone="edge" rx={9} />
            <text x={139} y={68} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>All Visitors</text>
            <text x={139} y={96} textAnchor="middle" fontSize={11.5} fill={p.textPrimary}>Up to ~512 concurrent</text>
            <text x={139} y={116} textAnchor="middle" fontSize={11.5} fill={p.textPrimary}>proxied HTTP calls</text>
            <text x={139} y={148} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textSecondary}>(1 socket in + 1 socket out = 2)</text>

            <path d="M 254 129 L 330 129" stroke={p.semantic.proxy.main} strokeWidth={2.5} />

            <SvgNodeBox x={330} y={28} width={466} height={202} tone="proxy" rx={9} />
            <text x={563} y={58} textAnchor="middle" fontSize={13} fontWeight={700} fontFamily={p.fontMono} fill={p.semantic.proxy.text}>
              events {'{'} worker_connections 1024; {'}'}
            </text>
            <SvgNodeBox x={355} y={78} width={416} height={62} plain rx={7} strokeWidth={1.5} />
            <text x={563} y={104} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>1 Worker Process = 1 Linux epoll Event Loop</text>
            <text x={563} y={126} textAnchor="middle" fontSize={11} fill={p.textSecondary}>1024 = classic safe OS file-descriptor default (ulimit -n)</text>
            <SvgNodeBox x={355} y={156} width={416} height={52} plain rx={7} strokeWidth={1.5} />
            <text x={563} y={187} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>Protects Nginx itself from running out of OS sockets/RAM</text>
          </g>
        ) : (
          <g>
            <SvgNodeBox x={24} y={30} width={210} height={86} tone="api" rx={8} />
            <text x={129} y={64} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>Normal User (2 req/s)</text>
            <text x={129} y={88} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>IP 103.21.1.5</text>

            <SvgNodeBox x={24} y={142} width={210} height={86} tone="warn" rx={8} />
            <text x={129} y={176} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.warn.text}>Scraper Bot (90 req/s)</text>
            <text x={129} y={200} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>IP 186.247.173.32</text>

            <path d="M 234 73 L 310 95" stroke={p.semantic.api.main} strokeWidth={2.5} />
            <path d="M 234 185 L 310 160" stroke={p.semantic.warn.main} strokeWidth={2.5} />

            <SvgNodeBox x={310} y={34} width={250} height={190} tone="proxy" rx={9} />
            <text x={435} y={66} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.proxy.text}>limit_req_zone (10m RAM)</text>
            <text x={435} y={96} textAnchor="middle" fontSize={11} fill={p.textPrimary}>Tracks each IP&apos;s rate</text>
            <text x={435} y={122} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.semantic.api.text}>103.21.1.5 → Allow ✓</text>
            <text x={435} y={152} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.semantic.warn.text}>186.247.173.32 → Over limit!</text>
            <text x={435} y={190} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Lives in http {'{}'}, enforced in /api/</text>

            <path d="M 560 95 L 620 75" stroke={p.semantic.api.main} strokeWidth={2.5} />
            <path d="M 560 160 L 620 180" stroke={p.semantic.warn.main} strokeWidth={2.5} />

            <SvgNodeBox x={620} y={42} width={176} height={66} tone="api" rx={7} strokeWidth={1.5} />
            <text x={708} y={80} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>200 OK → server</text>

            <SvgNodeBox x={620} y={148} width={176} height={66} tone="warn" rx={7} strokeWidth={1.5} />
            <text x={708} y={186} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.warn.text}>429 Too Many Reqs</text>
          </g>
        )}
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q3ImageSplitDiagram() {
  const [mode, setMode] = useState('image');
  const p = useSvgPalette();
  const split = mode === 'split';

  const caption = split
    ? '**1 vs. 2 containers:** 1 Nginx is fine for tiny static apps; 2 containers separate TLS/proxy changes from React builds and let `client` change freely.'
    : '**Base image inheritance:** `nginx:stable-alpine` ships both `nginx.conf` and a default `conf.d/default.conf`—you overwrite only what you need.';

  return (
    <DiagramCard
      title="Base Image Files vs. 1- vs. 2-Container Lifecycle"
      modes={[
        { key: 'image', label: '1. Inside nginx:alpine' },
        { key: 'split', label: '2. 1 vs 2 Containers' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 265" ariaLabel="Files shipped inside nginx alpine image and comparison of 1 versus 2 containers">
        {!split ? (
          <g>
            <SvgNodeBox x={24} y={24} width={772} height={218} plain rx={9} strokeWidth={1.5} />
            <text x={44} y={52} fontSize={13} fontWeight={700} fill={p.textPrimary}>Inside fresh FROM nginx:stable-alpine image (before your COPY):</text>

            <SvgNodeBox x={44} y={72} width={350} height={148} tone="proxy" rx={8} />
            <text x={219} y={100} textAnchor="middle" fontSize={12.5} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.proxy.text}>/etc/nginx/nginx.conf</text>
            <text x={219} y={126} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Already exists in base image!</text>
            <text x={219} y={150} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>events {'{'} worker_connections 1024; {'}'}</text>
            <text x={219} y={172} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>http {'{'} include conf.d/*.conf; {'}'}</text>
            <text x={219} y={200} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.proxy.text}>→ Inherited automatically</text>

            <path d="M 394 146 L 444 146" stroke={p.semantic.proxy.main} strokeWidth={2} />

            <SvgNodeBox x={444} y={72} width={332} height={148} tone="static" rx={8} />
            <text x={610} y={100} textAnchor="middle" fontSize={12.5} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.static.text}>/etc/nginx/conf.d/default.conf</text>
            <text x={610} y={126} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Also exists (default Welcome page)</text>
            <text x={610} y={154} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.textPrimary}>COPY overwrites ONLY this file</text>
            <text x={610} y={182} textAnchor="middle" fontSize={11} fill={p.semantic.static.text}>with your server {'{ ... }'} block</text>
          </g>
        ) : (
          <g>
            <SvgNodeBox x={24} y={24} width={372} height={218} tone="warn" rx={9} strokeWidth={1.5} />
            <text x={210} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.warn.text}>1-Container Trade-Off</text>
            <text x={210} y={84} textAnchor="middle" fontSize={11.5} fill={p.textPrimary}>Nginx holds ./dist + /api/ proxy + TLS</text>
            <text x={210} y={118} textAnchor="middle" fontSize={11} fill={p.semantic.api.text}>✓ Simpler Compose (fewer moving parts)</text>
            <text x={210} y={148} textAnchor="middle" fontSize={11} fill={p.semantic.warn.text}>✗ Proxy edit touches React container</text>
            <text x={210} y={178} textAnchor="middle" fontSize={11} fill={p.semantic.warn.text}>✗ Harder if React moves to SSR or CDN</text>

            <SvgNodeBox x={424} y={24} width={372} height={218} tone="api" rx={9} />
            <text x={610} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.api.text}>2-Container Split (Our Track)</text>
            <text x={610} y={84} textAnchor="middle" fontSize={11.5} fill={p.textPrimary}>gateway (:80/:443) → client (:80) + server</text>
            <text x={610} y={118} textAnchor="middle" fontSize={11} fill={p.semantic.api.text}>✓ Gateway image rebuilds in 0.4s</text>
            <text x={610} y={148} textAnchor="middle" fontSize={11} fill={p.semantic.api.text}>✓ Swap client to Next.js/CDN transparently</text>
            <text x={610} y={178} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Minor cost: 1 small extra container</text>
          </g>
        )}
      </SvgCanvas>
    </DiagramCard>
  );
}

const Q4_DATA = {
  env: { uri: '/ . e n v', ok: false, t: 'MATCHES "/." at index 0 → deny all; (403 Forbidden)', s: 'Slash "/" followed directly by literal "." stops the probe at the gateway.', c: '**`/.env` matches `/\\.`:** Position 0 is `/` and position 1 is `.`, so Nginx triggers `deny all;` immediately.' },
  git: { uri: '/ . g i t / H E A D', ok: false, t: 'MATCHES "/." at index 0 → deny all; (403 Forbidden)', s: 'Blocks /.git/HEAD, /.git/config, and every file inside /.git/.', c: '**`/.git/HEAD` matches `/\\.`:** Without this, scanners can read exposed dotfiles or hit SPA fallback.' },
  sub: { uri: '/ a p i / . e n v . b a k', ok: false, t: 'MATCHES "/." inside path → deny all; (403 Forbidden)', s: 'No ^ anchor means /\\. catches dotfiles in nested subdirectories too.', c: '**Nested dotfile caught:** Even under `/api/.env.bak`, Nginx spots `/.` and denies it.' },
  ok: { uri: '/ a s s e t s / a p p . j s', ok: true, t: 'NO MATCH — passes safely (next char after "/" is "a" and "a", not ".")', s: 'The dot in app.js comes after "app", not right after "/", so assets load normally.', c: '**`/assets/app.js` is untouched:** Neither slash is followed by a dot, so static JS/CSS load `200 OK`.' },
} as const;

export function Q4RegexDiagram() {
  const [pathKey, setPathKey] = useState<keyof typeof Q4_DATA>('env');
  const p = useSvgPalette();
  const d = Q4_DATA[pathKey];
  const tone = d.ok ? 'api' : 'warn';

  return (
    <DiagramCard
      title="Regex Scanner: Test Paths Against `/\\.`"
      modes={[
        { key: 'env', label: '/.env' },
        { key: 'git', label: '/.git/HEAD' },
        { key: 'sub', label: '/api/.env.bak' },
        { key: 'ok', label: '/assets/app.js' },
      ]}
      activeMode={pathKey}
      onModeChange={(next) => setPathKey(next as keyof typeof Q4_DATA)}
      caption={d.c}
    >
      <SvgCanvas viewBox="0 0 820 245" ariaLabel="Character-by-character match test of location tilde slash backslash dot">
        <SvgNodeBox x={24} y={28} width={772} height={90} plain rx={9} strokeWidth={1.5} />
        <text x={410} y={54} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textSecondary}>Pattern:  location  ~  /\.</text>
        <text x={410} y={92} textAnchor="middle" fontSize={22} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic[tone].text}>{d.uri}</text>

        <SvgNodeBox x={110} y={142} width={600} height={76} tone={tone} rx={9} />
        <text x={410} y={174} textAnchor="middle" fontSize={14} fontWeight={700} fill={p.semantic[tone].text}>{d.t}</text>
        <text x={410} y={199} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>{d.s}</text>
      </SvgCanvas>
    </DiagramCard>
  );
}

const Q5_DATA = {
  page: { url: '/todos/42', g1: '/api/ (5 chars) → No', g2: '/ (1 char) → Wins!', g3: 'Forwards to client:80', tone: 'static' as const, d1: 'client:80 (try_files)', d2: 'No file named /todos/42', d3: 'Returns /index.html (200)', d4: 'React reads URL → draws Todo #42', c: '**`/todos/42`:** `gateway` routes via `/` to `client`; `try_files` falls back to `/index.html`, and React renders the page in Chrome.' },
  js: { url: '/assets/app.js', g1: '/api/ (5 chars) → No', g2: '/ (1 char) → Wins!', g3: 'Forwards to client:80', tone: 'static' as const, d1: 'client:80 (try_files)', d2: 'Found real file in ./dist!', d3: 'Returns app.js (200 OK)', d4: 'Browser runs React bundle', c: '**`/assets/app.js`:** `try_files $uri` finds the exact compiled JS file on disk and sends it.' },
  api: { url: '/api/todos', g1: '/api/ (5 chars) → Wins!', g2: '/ (1 char) → Shorter', g3: 'Forwards to server:5000', tone: 'api' as const, d1: 'server:5000 (Express)', d2: 'app.use("/api/todos")', d3: 'Queries PostgreSQL', d4: 'Returns Todo JSON (200)', c: '**`/api/todos`:** `/api/` (5 chars) beats `/` (1 char), so Nginx sends it to Express—not `client`.' },
} as const;

export function Q5SpaPrefixDiagram() {
  const [mode, setMode] = useState<keyof typeof Q5_DATA>('page');
  const p = useSvgPalette();
  const d = Q5_DATA[mode];
  const isApi = d.tone === 'api';

  return (
    <DiagramCard
      title="Trace: How `/` Serves Both Static Assets & React Pages"
      modes={[
        { key: 'page', label: 'GET /todos/42 (Page)' },
        { key: 'js', label: 'GET /assets/app.js (Asset)' },
        { key: 'api', label: 'GET /api/todos (API)' },
      ]}
      activeMode={mode}
      onModeChange={(next) => setMode(next as keyof typeof Q5_DATA)}
      caption={d.c}
    >
      <SvgCanvas viewBox="0 0 820 260" ariaLabel="Trace showing how prefix matching and try_files hand off React routes to the browser">
        <SvgNodeBox x={20} y={74} width={170} height={106} tone="edge" rx={8} />
        <text x={105} y={108} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.edge.text}>Browser URL</text>
        <text x={105} y={135} textAnchor="middle" fontSize={12.5} fontFamily={p.fontMono} fontWeight={700} fill={p.textPrimary}>{d.url}</text>

        <path d="M 190 127 L 245 127" stroke={p.semantic.proxy.main} strokeWidth={2.5} />

        <SvgNodeBox x={245} y={54} width={225} height={146} tone="proxy" rx={9} />
        <text x={357} y={84} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>gateway Prefix Check</text>
        <text x={357} y={114} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={isApi ? p.semantic.api.text : p.textSecondary}>{d.g1}</text>
        <text x={357} y={142} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fontWeight={700} fill={isApi ? p.textSecondary : p.semantic.static.text}>{d.g2}</text>
        <text x={357} y={174} textAnchor="middle" fontSize={11} fill={p.textSecondary}>{d.g3}</text>

        <path d="M 470 127 L 525 127" stroke={p.semantic[d.tone].main} strokeWidth={2.5} />

        <SvgNodeBox x={525} y={42} width={275} height={172} tone={d.tone} rx={9} />
        <text x={662} y={74} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic[d.tone].text}>{d.d1}</text>
        <text x={662} y={106} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>{d.d2}</text>
        <text x={662} y={136} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.semantic[d.tone].text}>{d.d3}</text>
        <text x={662} y={168} textAnchor="middle" fontSize={11} fill={p.textSecondary}>{d.d4}</text>
      </SvgCanvas>
    </DiagramCard>
  );
}

const Q6_DATA = {
  ex1: { inUri: '/api/todos', sub: 'Matched: location /api/', loc: 'location /api/', pp: 'proxy_pass http://server:5000/;', op: 'Replaces /api/ → /', out: '/todos (404)', warn: true, c: '**Case 1 confirmed:** Trailing `/` strips `/api/`, sending `/todos` instead of `/api/todos`.' },
  ex2: { inUri: '/xyz/api/todos', sub: 'Starts with /xyz/', loc: 'location /xyz/', pp: 'proxy_pass http://server:5000/;', op: 'Replaces /xyz/ → /', out: '/api/todos (200!)', warn: false, c: '**Case 2 confirmed:** `location /xyz/` strips leading `/xyz/`, leaving `/api/todos` for Express!' },
  ex3: { inUri: '/api/xyz/todos', sub: 'Starts with /api/, NOT /xyz/', loc: 'location /xyz/ SKIPPED', pp: 'Matches location /api/ instead', op: 'Prefix only checks index 0', out: 'Never hits /xyz/', warn: false, c: '**Case 3 confirmed:** Prefix matching always anchors at the start of the path—`/api/xyz/todos` never hits `location /xyz/`.' },
} as const;

export function Q6ProxyPassDiagram() {
  const [mode, setMode] = useState<keyof typeof Q6_DATA>('ex1');
  const p = useSvgPalette();
  const d = Q6_DATA[mode];
  const tone = d.warn ? 'warn' : 'api';

  return (
    <DiagramCard
      title="Test Your 3 Examples Live"
      modes={[
        { key: 'ex1', label: '1. /api/ + :5000/' },
        { key: 'ex2', label: '2. /xyz/ + /xyz/api/todos' },
        { key: 'ex3', label: '3. /api/xyz/todos' },
      ]}
      activeMode={mode}
      onModeChange={(next) => setMode(next as keyof typeof Q6_DATA)}
      caption={d.c}
    >
      <SvgCanvas viewBox="0 0 820 245" ariaLabel="Interactive verification of proxy_pass trailing slash and prefix anchoring">
        <SvgNodeBox x={24} y={54} width={220} height={132} tone="edge" rx={8} />
        <text x={134} y={88} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.edge.text}>Incoming URI</text>
        <text x={134} y={124} textAnchor="middle" fontSize={13.5} fontFamily={p.fontMono} fontWeight={700} fill={p.textPrimary}>{d.inUri}</text>
        <text x={134} y={154} textAnchor="middle" fontSize={11} fill={p.textSecondary}>{d.sub}</text>

        <path d="M 244 120 L 300 120" stroke={p.semantic.proxy.main} strokeWidth={2.5} />

        <SvgNodeBox x={300} y={44} width={265} height={152} tone="proxy" rx={9} />
        <text x={432} y={76} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.proxy.text}>{d.loc}</text>
        <text x={432} y={108} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>{d.pp}</text>
        <text x={432} y={144} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.semantic[tone].text}>{d.op}</text>

        <path d="M 565 120 L 620 120" stroke={p.semantic[tone].main} strokeWidth={2.5} />

        <SvgNodeBox x={620} y={54} width={176} height={132} tone={tone} rx={8} />
        <text x={708} y={88} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>Backend Sees</text>
        <text x={708} y={124} textAnchor="middle" fontSize={13.5} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic[tone].text}>{d.out}</text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q7ForwardedDiagram() {
  const [mode, setMode] = useState('without');
  const p = useSvgPalette();
  const ok = mode === 'with';
  const tone = ok ? 'api' : 'warn';

  const caption = ok
    ? "**With forwarding headers:** Express knows the visitor's real public IP (`203.0.113.9`) and that they used `https`."
    : '**Without forwarding headers:** Express thinks every request comes from `172.18.0.2` over insecure `http`.';

  return (
    <DiagramCard
      title="Effect on Express: Without vs. With Headers"
      modes={[
        { key: 'without', label: 'Without Headers (Blind)' },
        { key: 'with', label: 'With X-Forwarded-*' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 245" ariaLabel="Comparison of what Express sees with and without X-Forwarded-For and X-Forwarded-Proto headers">
        <SvgNodeBox x={20} y={54} width={180} height={132} tone="edge" rx={8} />
        <text x={110} y={88} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.edge.text}>Real Visitor</text>
        <text x={110} y={118} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>IP: 203.0.113.9</text>
        <text x={110} y={144} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.semantic.api.text}>Proto: https://</text>

        <path d="M 200 120 L 250 120" stroke={p.semantic.edge.main} strokeWidth={2.5} />

        <SvgNodeBox x={250} y={42} width={230} height={156} tone="proxy" rx={9} />
        <text x={365} y={74} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>gateway (172.18.0.2)</text>
        <text x={365} y={102} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Terminates TLS (:443)</text>
        <text x={365} y={138} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.semantic[tone].text}>
          {ok ? 'Injects X-Forwarded-For + Proto' : 'Drops visitor IP & scheme'}
        </text>
        <text x={365} y={168} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Talks HTTP to :5000</text>

        <path d="M 480 120 L 535 120" stroke={p.semantic[tone].main} strokeWidth={2.5} />

        <SvgNodeBox x={535} y={42} width={265} height={156} tone={tone} rx={9} />
        <text x={667} y={74} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.textPrimary}>Express Sees (req):</text>
        <text x={667} y={114} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic[tone].text}>
          {ok ? 'IP = 203.0.113.9 (Real!)' : 'IP = 172.18.0.2 (Wrong!)'}
        </text>
        <text x={667} y={148} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic[tone].text}>
          {ok ? 'Proto = https (Real!)' : 'Proto = http (Wrong!)'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q8ComposeParityDiagram() {
  const [mode, setMode] = useState('prodonly');
  const p = useSvgPalette();
  const par = mode === 'parity';

  const caption = par
    ? '**With `gateway` in all 3 Compose files:** Local dev and Playwright E2E catch routing mistakes in CI before EC2 ever sees them.'
    : '**Without `gateway` in `test-compose.yaml`:** CI passes by testing `vite preview`, leaving Nginx bugs invisible until production deploy.';

  return (
    <DiagramCard
      title="CI Pipeline Parity: Prod-Only Gateway vs. Full Parity"
      modes={[
        { key: 'prodonly', label: 'Prod-Only Gateway (Risk!)' },
        { key: 'parity', label: 'All 3 Compose Files (Safe)' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 250" ariaLabel="Comparison of prod-only gateway versus adding gateway to dev test and prod compose files">
        <SvgNodeBox x={24} y={40} width={235} height={168} tone="edge" rx={8} />
        <text x={141} y={72} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.edge.text}>CI Job: test-e2e</text>
        <text x={141} y={98} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>test-compose.yaml</text>
        <text x={141} y={134} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={par ? p.semantic.api.text : p.semantic.warn.text}>
          {par ? 'Tests gateway :3000 → client/server' : 'Tests vite preview :3000'}
        </text>
        <text x={141} y={168} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={par ? p.semantic.warn.text : p.semantic.api.text}>
          {par ? 'CI Catches Nginx Bug Early!' : 'CI: GREEN ✓ (Blind!)'}
        </text>

        <path d="M 259 124 L 325 124" stroke={p.semantic.proxy.main} strokeWidth={2.5} />

        <SvgNodeBox x={325} y={40} width={205} height={168} tone="proxy" rx={8} />
        <text x={427} y={78} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>gateway/nginx.conf</text>
        <text x={427} y={118} textAnchor="middle" fontSize={11} fill={par ? p.semantic.api.text : p.semantic.warn.text}>
          {par ? 'Bug fixed in PR before merge' : 'Has /todos trailing-slash bug'}
        </text>
        <text x={427} y={154} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {par ? 'Verified by Playwright E2E' : 'Never tested before EC2!'}
        </text>

        <path d="M 530 124 L 585 124" stroke={par ? p.semantic.api.main : p.semantic.warn.main} strokeWidth={2.5} />

        <SvgNodeBox x={585} y={40} width={210} height={168} tone={par ? 'api' : 'warn'} rx={8} />
        <text x={690} y={74} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.textPrimary}>EC2 (prod-compose.yaml)</text>
        <text x={690} y={122} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={par ? p.semantic.api.text : p.semantic.warn.text}>
          {par ? 'Deploy Succeeds Cleanly ✓' : 'Deploy Fails & Rolls Back!'}
        </text>
        <text x={690} y={162} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {par ? 'Identical gateway topology' : 'First time Nginx actually runs'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q9ScalingDiagram() {
  const [mode, setMode] = useState('scale');
  const p = useSvgPalette();

  const caption =
    mode === 'scale'
      ? '**Per-worker, not divided:** `worker_connections 1024` belongs to *each* worker process—so 2 CPU cores with `worker_processes auto;` gives `2 × 1,024 = 2,048` total concurrent sockets.'
      : mode === 'smt'
        ? '**Cores vs. hardware threads:** x86 cores usually run 2 threads/core (SMT-2), IBM POWER runs 4–8, and cloud ARM (AWS Graviton) runs 1—higher-end CPUs bring both stronger single cores and more total cores.'
        : "**Origin of `1024`:** Chosen to stay inside Linux's classic `ulimit -n 1024` open-file limit—not a CPU limit. Raise `ulimit -n` + `worker_connections` whenever you need tens of thousands of idle sockets.";

  return (
    <DiagramCard
      title="Hardware & Nginx Scaling Visualizer"
      modes={[
        { key: 'scale', label: '1. 1 vs 2 CPUs (Not 512+512)' },
        { key: 'smt', label: '2. Core vs Threads (SMT)' },
        { key: 'ulimit', label: '3. Why 1024 (ulimit -n)' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 285" ariaLabel="Diagram explaining Nginx worker scaling across CPU cores, physical cores versus SMT hardware threads, and ulimit 1024">
        {mode === 'scale' && (
          <g>
            <SvgNodeBox x={20} y={24} width={372} height={236} plain rx={9} strokeWidth={1.5} />
            <text x={206} y={52} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.textPrimary}>1 CPU Core (worker_processes 1)</text>
            <SvgNodeBox x={44} y={74} width={324} height={106} tone="proxy" rx={8} />
            <text x={206} y={106} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>Nginx Worker #1 (Core 0)</text>
            <text x={206} y={132} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fill={p.textPrimary}>worker_connections 1024;</text>
            <text x={206} y={158} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>Owns its own 1,024 socket slots</text>
            <SvgNodeBox x={44} y={196} width={324} height={44} plain rx={7} strokeWidth={1} />
            <text x={206} y={223} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>Total = 1 × 1,024 = 1,024 sockets</text>

            <SvgNodeBox x={424} y={24} width={376} height={236} tone="api" rx={9} />
            <text x={612} y={52} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.api.text}>2 CPU Cores (worker_processes auto)</text>
            <SvgNodeBox x={444} y={74} width={160} height={106} tone="api" plain rx={8} strokeWidth={1.5} />
            <text x={524} y={104} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>Worker #1</text>
            <text x={524} y={128} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>1,024 slots</text>
            <text x={524} y={154} textAnchor="middle" fontSize={10.5} fill={p.textSecondary}>(NOT 512!)</text>
            <SvgNodeBox x={620} y={74} width={160} height={106} tone="api" plain rx={8} strokeWidth={1.5} />
            <text x={700} y={104} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>Worker #2</text>
            <text x={700} y={128} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>1,024 slots</text>
            <text x={700} y={154} textAnchor="middle" fontSize={10.5} fill={p.textSecondary}>(NOT 512!)</text>
            <SvgNodeBox x={444} y={196} width={336} height={44} tone="api" plain rx={7} strokeWidth={1.5} />
            <text x={612} y={223} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.api.text}>Total = 2 × 1,024 = 2,048 sockets!</text>
          </g>
        )}

        {mode === 'smt' && (
          <g>
            <SvgNodeBox x={20} y={24} width={465} height={236} tone="static" rx={9} />
            <text x={252} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.static.text}>1 Physical Core (Real Silicon Execution Engine)</text>
            <SvgNodeBox x={44} y={72} width={198} height={72} tone="static" plain rx={7} strokeWidth={1.5} />
            <text x={143} y={102} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>Thread 0 (vCPU 0)</text>
            <text x={143} y={124} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Runs while Thread 1 waits</text>
            <SvgNodeBox x={262} y={72} width={198} height={72} tone="static" plain rx={7} strokeWidth={1.5} />
            <text x={361} y={102} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>Thread 1 (vCPU 1)</text>
            <text x={361} y={124} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Shares core&apos;s ALUs & L1 cache</text>
            <SvgNodeBox x={44} y={160} width={416} height={78} plain rx={7} strokeWidth={1} />
            <text x={252} y={188} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.textPrimary}>Shared Silicon: ALUs + L1/L2 Cache + Crypto (AES/SHA)</text>
            <text x={252} y={214} textAnchor="middle" fontSize={11} fill={p.textSecondary}>2 threads ≠ 2× speed (~15–30% gain); 1 physical core beats 2 shared vCPUs</text>

            <SvgNodeBox x={505} y={24} width={295} height={236} plain rx={9} strokeWidth={1.5} />
            <text x={652} y={54} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.textPrimary}>Threads per Core by CPU</text>
            <text x={525} y={92} fontSize={11.5} fontWeight={700} fill={p.semantic.api.text}>• AWS Graviton / E-cores:</text>
            <text x={537} y={112} fontSize={11} fill={p.textSecondary}>1 thread/core (No SMT)</text>
            <text x={525} y={146} fontSize={11.5} fontWeight={700} fill={p.semantic.proxy.text}>• Ryzen / Threadripper / EPYC:</text>
            <text x={537} y={166} fontSize={11} fill={p.textSecondary}>2 threads/core (SMT-2)</text>
            <text x={525} y={200} fontSize={11.5} fontWeight={700} fill={p.semantic.static.text}>• IBM POWER9 / POWER10:</text>
            <text x={537} y={220} fontSize={11} fill={p.textSecondary}>4 or 8 threads/core (SMT-4/8)</text>
          </g>
        )}

        {mode === 'ulimit' && (
          <g>
            <SvgNodeBox x={20} y={24} width={780} height={236} plain rx={9} strokeWidth={1.5} />
            <text x={410} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.textPrimary}>
              Why Nginx Sample Uses 1024: Linux Per-Process File Descriptor Limit (ulimit -n)
            </text>
            <SvgNodeBox x={44} y={76} width={350} height={158} tone="warn" rx={8} strokeWidth={1.5} />
            <text x={219} y={106} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.warn.text}>Default Linux Limit: 1024 FDs</text>
            <text x={64} y={136} fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>fd 0..2  → stdin, stdout, stderr</text>
            <text x={64} y={160} fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>fd 3..N  → open logs + TCP sockets</text>
            <text x={64} y={190} fontSize={11} fill={p.textSecondary}>Nginx picked 1024 so it won&apos;t hit EMFILE errors</text>
            <text x={64} y={210} fontSize={11} fill={p.semantic.warn.text}>(&quot;Too many open files&quot;) on fresh Linux boxes.</text>

            <path d="M 394 155 L 444 155" stroke={p.semantic.api.main} strokeWidth={2.5} />

            <SvgNodeBox x={444} y={76} width={332} height={158} tone="api" rx={8} />
            <text x={610} y={106} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.api.text}>Production Tuning (Optional)</text>
            <text x={464} y={138} fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>worker_rlimit_nofile 65535;</text>
            <text x={464} y={162} fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>worker_connections 8192;</text>
            <text x={464} y={192} fontSize={11} fill={p.textSecondary}>Idle sockets cost ~2–4 KB RAM each.</text>
            <text x={464} y={212} fontSize={11} fill={p.semantic.api.text}>CPU speed matters for TLS + gzip + high RPS!</text>
          </g>
        )}
      </SvgCanvas>
    </DiagramCard>
  );
}

export function Q10TlsDiagram() {
  const [mode, setMode] = useState('handshake');
  const p = useSvgPalette();
  const markerId = useId();

  const caption =
    mode === 'handshake'
      ? '**TLS 1.3 handshake:** Asymmetric keys + certificate prove server identity and derive a shared symmetric key `K` in one round trip—then fast symmetric encryption protects all HTTP traffic.'
      : mode === 'term'
        ? '**TLS termination:** HTTPS stops at `gateway:443`; `gateway` decrypts requests once, adds `X-Forwarded-Proto: https`, and sends plain internal HTTP to `client` and `server`.'
        : "**ACME domain proof:** Let's Encrypt verifies you control `s3nsh1-dev.online` by fetching Certbot's challenge token over port `80` before issuing your signed 90-day certificate.";

  return (
    <DiagramCard
      title="Mechanism: Inside TLS 1.3, Gateway Termination & ACME"
      modes={[
        { key: 'handshake', label: '1. TLS 1.3 Handshake' },
        { key: 'term', label: '2. TLS Termination' },
        { key: 'acme', label: "3. Let's Encrypt ACME" },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 820 295" ariaLabel="Diagram showing TLS 1.3 handshake, gateway TLS termination, and Let's Encrypt ACME validation">
        <SvgArrowMarkers idPrefix={markerId} />

        {mode === 'handshake' && (
          <g>
            <SvgNodeBox x={24} y={24} width={180} height={245} tone="edge" rx={9} />
            <text x={114} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>Browser</text>
            <text x={114} y={80} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Has trusted CA roots</text>
            <SvgNodeBox x={38} y={182} width={152} height={68} tone="api" plain rx={6} strokeWidth={1.5} />
            <text x={114} y={208} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.api.text}>Derives Shared</text>
            <text x={114} y={228} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.api.text}>Symmetric Key K</text>

            <SvgNodeBox x={596} y={24} width={200} height={245} tone="proxy" rx={9} />
            <text x={696} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>gateway (:443)</text>
            <text x={696} y={78} textAnchor="middle" fontSize={10.5} fontFamily={p.fontMono} fill={p.textSecondary}>fullchain.pem (public)</text>
            <text x={696} y={96} textAnchor="middle" fontSize={10.5} fontFamily={p.fontMono} fill={p.semantic.warn.text}>privkey.pem (secret!)</text>
            <SvgNodeBox x={610} y={182} width={172} height={68} tone="api" plain rx={6} strokeWidth={1.5} />
            <text x={696} y={208} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.api.text}>Derives Identical</text>
            <text x={696} y={228} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.api.text}>Symmetric Key K</text>

            <path d="M 204 72 L 592 72" stroke={p.semantic.edge.main} strokeWidth={2.5} markerEnd={`url(#${markerId}-edge)`} />
            <text x={398} y={61} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.semantic.edge.text}>
              1. ClientHello + Browser ECDHE Key Share
            </text>

            <path d="M 592 128 L 204 128" stroke={p.semantic.proxy.main} strokeWidth={2.5} markerEnd={`url(#${markerId}-proxy)`} />
            <text x={398} y={116} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.semantic.proxy.text}>
              2. ServerHello + Key Share + Cert + Signature (privkey)
            </text>
            <text x={398} y={148} textAnchor="middle" fontSize={10.5} fill={p.textSecondary}>
              Browser checks Let&apos;s Encrypt signature & hostname s3nsh1-dev.online
            </text>

            <path d="M 204 216 L 592 216" stroke={p.semantic.api.main} strokeWidth={3} markerEnd={`url(#${markerId}-api)`} />
            <text x={398} y={204} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>
              3. Encrypted HTTP (AES-GCM / ChaCha20 with Key K)
            </text>
            <text x={398} y={236} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
              TLS 1.3 completes Steps 1–2 in 1 Round Trip (1-RTT)
            </text>
          </g>
        )}

        {mode === 'term' && (
          <g>
            <SvgNodeBox x={20} y={75} width={150} height={125} tone="edge" rx={8} />
            <text x={95} y={114} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.edge.text}>Visitor</text>
            <text x={95} y={138} textAnchor="middle" fontSize={11} fill={p.textPrimary}>Public Internet</text>
            <text x={95} y={162} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.semantic.api.text}>HTTPS :443</text>

            <path d="M 170 137 L 265 137" stroke={p.semantic.api.main} strokeWidth={3} markerEnd={`url(#${markerId}-api)`} />
            <text x={217} y={122} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.api.text}>TLS Encrypted</text>

            <SvgNodeBox x={270} y={38} width={245} height={206} tone="proxy" rx={9} />
            <text x={392} y={68} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>gateway (Terminates TLS)</text>
            <text x={392} y={96} textAnchor="middle" fontSize={11} fill={p.textPrimary}>Decrypts HTTPS using privkey.pem</text>
            <text x={392} y={122} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Enforces rate limit, CSP, gzip</text>
            <SvgNodeBox x={290} y={142} width={205} height={44} plain rx={6} strokeWidth={1} />
            <text x={392} y={168} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.proxy.text}>X-Forwarded-Proto: https</text>
            <text x={392} y={218} textAnchor="middle" fontSize={10.5} fill={p.textSecondary}>Certs mounted :ro on gateway only</text>

            <path d="M 515 102 L 605 82" stroke={p.semantic.static.main} strokeWidth={2} />
            <path d="M 515 178 L 605 202" stroke={p.semantic.api.main} strokeWidth={2} />

            <SvgNodeBox x={610} y={42} width={190} height={84} tone="static" rx={8} strokeWidth={1.5} />
            <text x={705} y={74} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.static.text}>client :80 (Internal)</text>
            <text x={705} y={98} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Plain HTTP — zero certs</text>

            <SvgNodeBox x={610} y={160} width={190} height={84} tone="api" rx={8} strokeWidth={1.5} />
            <text x={705} y={192} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>server :5000 (Internal)</text>
            <text x={705} y={216} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Plain HTTP — zero certs</text>
          </g>
        )}

        {mode === 'acme' && (
          <g>
            <SvgNodeBox x={24} y={34} width={230} height={218} tone="static" rx={9} />
            <text x={139} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.static.text}>Let&apos;s Encrypt CA</text>
            <text x={139} y={102} textAnchor="middle" fontSize={11} fill={p.textPrimary}>1. Asks DNS for s3nsh1-dev.online</text>
            <text x={139} y={126} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.semantic.static.text}>→ 3.7.136.55</text>
            <text x={139} y={164} textAnchor="middle" fontSize={11} fill={p.textPrimary}>2. HTTP GET challenge token</text>
            <text x={139} y={206} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.semantic.api.text}>3. Issues signed 90-day cert!</text>

            <path d="M 254 115 L 430 115" stroke={p.semantic.edge.main} strokeWidth={2.5} markerEnd={`url(#${markerId}-edge)`} />
            <text x={342} y={102} textAnchor="middle" fontSize={10.5} fontFamily={p.fontMono} fill={p.semantic.edge.text}>
              GET /.well-known/acme-challenge/xyz
            </text>

            <path d="M 430 175 L 254 175" stroke={p.semantic.api.main} strokeWidth={2.5} markerEnd={`url(#${markerId}-api)`} />
            <text x={342} y={162} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={p.semantic.api.text}>200 OK (Token matches!)</text>

            <SvgNodeBox x={434} y={34} width={362} height={218} tone="proxy" rx={9} />
            <text x={615} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>Your EC2 Host (3.7.136.55)</text>
            <text x={615} y={98} textAnchor="middle" fontSize={11} fill={p.textPrimary}>Certbot generates privkey.pem on EC2 (never leaves!)</text>
            <text x={615} y={124} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Places proof token on port 80 for gateway to serve</text>
            <SvgNodeBox x={458} y={148} width={314} height={78} plain rx={7} strokeWidth={1} />
            <text x={615} y={176} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.api.text}>
              /etc/letsencrypt/live/s3nsh1-dev.online/
            </text>
            <text x={615} y={202} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>
              fullchain.pem + privkey.pem → mounted :ro
            </text>
          </g>
        )}
      </SvgCanvas>
    </DiagramCard>
  );
}
