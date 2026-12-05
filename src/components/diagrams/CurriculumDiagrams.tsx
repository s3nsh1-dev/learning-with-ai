import { useId, useState } from 'react';
import { DiagramCard } from './DiagramCard';
import { SvgArrowMarkers, SvgCanvas, SvgNodeBox, useSvgPalette } from './SvgPrimitives';

export function T1TopologyDiagram() {
  const [mode, setMode] = useState('prod');
  const p = useSvgPalette();
  const markerId = useId();
  const scan = mode === 'scan';
  const dev = mode === 'dev';

  const caption = scan
    ? '**Attack surface shrink:** Direct scans to port `5000` or `client` fail at the host firewall because only `gateway` publishes a port.'
    : dev
      ? '**Dev & Test parity:** Mapping `3000:80` keeps Playwright and local browser URLs identical while routing through `gateway`.'
      : "**Production isolation:** Only `gateway` binds host port `80`; `client` and `server` exist solely on Docker's internal bridge network.";

  return (
    <DiagramCard
      title="Topology: Network Boundary & Port Isolation"
      modes={[
        { key: 'prod', label: 'Prod (EC2 :80)' },
        { key: 'dev', label: 'Dev / Test (:3000)' },
        { key: 'scan', label: 'Direct Port Scan Blocked' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 250" ariaLabel="3-container network isolation showing only gateway exposing host ports">
        <SvgArrowMarkers idPrefix={markerId} />
        <SvgNodeBox x={20} y={72} width={166} height={114} tone="edge" />
        <text x={103} y={108} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>
          {scan ? 'Internet Scanner' : dev ? 'Local Dev / Playwright' : 'Public User'}
        </text>
        <text x={103} y={132} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>
          {scan ? 'Probes :5000 / :80 directly' : dev ? 'http://localhost:3000' : 'http://3.7.136.55'}
        </text>
        <text x={103} y={158} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.semantic.edge.text}>
          {scan ? 'Tries Express directly' : dev ? 'Host Port 3000' : 'Host Port 80'}
        </text>

        <rect x={255} y={12} width={645} height={226} rx={12} fill="none" stroke={p.semantic.neutral.border} strokeWidth={2} strokeDasharray="6 4" />
        <text x={275} y={34} fontSize={11.5} fontWeight={700} fontFamily={p.fontMono} fill={p.textSecondary}>
          DOCKER COMPOSE BRIDGE NETWORK (PRIVATE)
        </text>

        <path d="M 186 129 L 284 129" stroke={p.semantic.edge.main} strokeWidth={2.5} markerEnd={`url(#${markerId}-edge)`} fill="none" />
        <text x={234} y={116} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.edge.text}>
          {dev ? '3000:80' : '80:80'}
        </text>

        <SvgNodeBox x={288} y={48} width={248} height={162} tone="proxy" />
        <text x={412} y={74} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={p.semantic.proxy.text}>gateway (Nginx)</text>
        <text x={412} y={96} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>
          {dev ? 'ports: ["3000:80"]' : 'ports: ["80:80"]'}
        </text>
        <SvgNodeBox x={306} y={110} width={212} height={36} tone="static" plain rx={6} strokeWidth={1.5} />
        <text x={412} y={133} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.semantic.static.text}>/ → http://client:80</text>
        <SvgNodeBox x={306} y={156} width={212} height={36} tone="api" plain rx={6} strokeWidth={1.5} />
        <text x={412} y={179} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.semantic.api.text}>/api/ → http://server:5000</text>

        <path d="M 536 92 L 618 78" stroke={p.semantic.static.main} strokeWidth={2.2} markerEnd={`url(#${markerId}-static)`} fill="none" />
        <path d="M 536 168 L 618 180" stroke={p.semantic.api.main} strokeWidth={2.2} markerEnd={`url(#${markerId}-api)`} fill="none" />

        <SvgNodeBox x={622} y={44} width={256} height={82} tone="static" />
        <text x={750} y={70} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.static.text}>client (Static Nginx)</text>
        <text x={750} y={92} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>expose: [&quot;80&quot;] (no ports)</text>
        <text x={750} y={112} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Serves /usr/share/nginx/html</text>

        <SvgNodeBox x={622} y={140} width={256} height={84} tone="api" />
        <text x={750} y={166} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.api.text}>server (Express API)</text>
        <text x={750} y={188} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>expose: [&quot;5000&quot;] (no ports)</text>
        <text x={750} y={208} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Talks to PostgreSQL</text>

        {scan && (
          <g>
            <path d="M 186 186 C 330 238, 490 238, 616 208" stroke={p.semantic.warn.main} strokeWidth={2.5} strokeDasharray="5 4" markerEnd={`url(#${markerId}-warn)`} fill="none" />
            <SvgNodeBox x={315} y={210} width={250} height={24} tone="warn" rx={6} strokeWidth={1.5} />
            <text x={440} y={226} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.semantic.warn.text}>Scanner hits :5000 → BLOCKED!</text>
          </g>
        )}
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T2SwitchboardDiagram() {
  const [req, setReq] = useState('api');
  const p = useSvgPalette();
  const isApi = req === 'api';

  const caption = isApi
    ? '**`/api/todos`:** Longest prefix `/api/` wins and forwards intact to `http://server:5000` with client identity headers.'
    : req === 'spa'
      ? '**`/todos/42`:** Falls to `location /` → `client:80` → `try_files` returns `/index.html` so React renders the route.'
      : '**`/assets/app.js`:** Falls to `location /` → `client:80` → `try_files` finds and serves the compiled JS file.';

  return (
    <DiagramCard
      title="Live Path Switchboard"
      modes={[
        { key: 'api', label: 'GET /api/todos' },
        { key: 'spa', label: 'GET /todos/42' },
        { key: 'asset', label: 'GET /assets/app.js' },
      ]}
      activeMode={req}
      onModeChange={setReq}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 880 230" ariaLabel="Gateway routing switchboard showing incoming request matched and forwarded to client or server">
        <SvgNodeBox x={16} y={48} width={184} height={132} tone="edge" />
        <text x={108} y={84} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>Incoming Request</text>
        <text x={108} y={118} textAnchor="middle" fontSize={13} fontFamily={p.fontMono} fontWeight={700} fill={p.textPrimary}>
          {isApi ? 'GET /api/todos' : req === 'spa' ? 'GET /todos/42' : 'GET /assets/app.js'}
        </text>
        <text x={108} y={150} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>Hits gateway :80</text>

        <path d="M 200 114 L 266 114" stroke={p.semantic.proxy.main} strokeWidth={2.5} />

        <SvgNodeBox x={266} y={20} width={308} height={190} tone="proxy" />
        <text x={420} y={48} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>gateway/nginx.conf</text>

        <SvgNodeBox x={284} y={64} width={272} height={60} tone="api" plain={!isApi} rx={7} strokeWidth={isApi ? 2 : 1} />
        <text x={420} y={88} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.api.text}>location /api/</text>
        <text x={420} y={110} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>proxy_pass http://server:5000;</text>

        <SvgNodeBox x={284} y={136} width={272} height={60} tone="static" plain={isApi} rx={7} strokeWidth={!isApi ? 2 : 1} />
        <text x={420} y={160} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.static.text}>location /</text>
        <text x={420} y={182} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>proxy_pass http://client:80;</text>

        <path d={isApi ? 'M 574 94 L 640 68' : 'M 574 166 L 640 166'} stroke={isApi ? p.semantic.api.main : p.semantic.static.main} strokeWidth={2.5} />

        <SvgNodeBox x={640} y={20} width={224} height={88} tone="api" plain={!isApi} rx={8} strokeWidth={isApi ? 2 : 1} />
        <text x={752} y={52} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.api.text}>server:5000</text>
        <text x={752} y={80} textAnchor="middle" fontSize={11.5} fill={isApi ? p.textPrimary : p.textSecondary}>
          {isApi ? 'Receives /api/todos + headers' : 'Idle for frontend request'}
        </text>

        <SvgNodeBox x={640} y={122} width={224} height={88} tone="static" plain={isApi} rx={8} strokeWidth={!isApi ? 2 : 1} />
        <text x={752} y={154} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.static.text}>client:80</text>
        <text x={752} y={182} textAnchor="middle" fontSize={11.5} fill={isApi ? p.textSecondary : p.textPrimary}>
          {isApi ? 'Idle for API call' : req === 'spa' ? 'try_files → /index.html' : 'Serves /assets/app.js'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T4BootTimelineDiagram() {
  const [mode, setMode] = useState('naive');
  const p = useSvgPalette();
  const ok = mode === 'healthy';

  const caption = ok
    ? '**With `service_healthy`:** Compose holds `gateway` until both `server` and `client` pass health probes (using `127.0.0.1` in Alpine).'
    : '**Without `service_healthy`:** `gateway` opens port 80 before Express connects to PostgreSQL, causing race-condition `502` errors.';

  return (
    <DiagramCard
      title="Container Boot Timeline (`t = 0.0s → 3.0s`)"
      modes={[
        { key: 'naive', label: '1. Without service_healthy' },
        { key: 'healthy', label: '2. With service_healthy' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 245" ariaLabel="Compose boot timeline comparing premature gateway startup against depends_on service_healthy">
        <line x1={36} y1={212} x2={884} y2={212} stroke={p.semantic.neutral.border} strokeWidth={2} />
        <text x={36} y={234} fontSize={11.5} fill={p.textSecondary}>t = 0.0s (up)</text>
        <text x={460} y={234} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>t = 2.0s (DB & static ready)</text>
        <text x={884} y={234} textAnchor="end" fontSize={11.5} fill={p.textSecondary}>t = 3.0s+ (Live)</text>

        <text x={36} y={28} fontSize={12.5} fontWeight={700} fill={p.semantic.api.text}>server + client containers</text>
        <SvgNodeBox x={36} y={38} width={404} height={44} tone="edge" rx={7} strokeWidth={1.5} />
        <text x={238} y={65} textAnchor="middle" fontSize={12} fill={p.semantic.edge.text}>Express connecting to DB · Nginx starting</text>

        <SvgNodeBox x={460} y={38} width={424} height={44} tone="api" rx={7} />
        <text x={672} y={65} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.semantic.api.text}>
          ✓ Healthchecks pass (/api/health & 127.0.0.1/)
        </text>

        <text x={36} y={114} fontSize={12.5} fontWeight={700} fill={p.semantic.proxy.text}>gateway container</text>
        <SvgNodeBox x={36} y={124} width={404} height={54} tone={ok ? 'neutral' : 'warn'} rx={7} />
        <text x={238} y={148} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={ok ? p.textSecondary : p.semantic.warn.text}>
          {ok ? 'Gateway WAITING (Port 80 closed)' : 'Opens :80 immediately (0.1s)!'}
        </text>
        <text x={238} y={167} textAnchor="middle" fontSize={11.5} fill={ok ? p.textSecondary : p.semantic.warn.text}>
          {ok ? 'Waits until client & server pass healthchecks' : 'Early curl / Playwright hits 502 Bad Gateway'}
        </text>

        <SvgNodeBox x={460} y={124} width={424} height={54} tone="api" rx={7} strokeWidth={1.5} />
        <text x={672} y={148} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.api.text}>Serving Traffic Cleanly (200 OK)</text>
        <text x={672} y={167} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>Both client and server reachable</text>

        <path d="M 238 124 L 238 86" stroke={ok ? p.semantic.api.main : p.semantic.warn.main} strokeWidth={2.5} />
        <text x={252} y={108} fontSize={11.5} fontWeight={700} fill={ok ? p.semantic.api.text : p.semantic.warn.text}>
          {ok ? 'Awaiting healthy backends' : 'Connection refused!'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T5CicdFlowDiagram() {
  const [mode, setMode] = useState('pr');
  const p = useSvgPalette();
  const main = mode === 'main';

  const caption = main
    ? '**On merge to `main`:** `publish-images` builds `-gateway`, `-client`, and `-server` to GHCR, then `deploy` updates EC2.'
    : '**On Pull Requests:** `test-e2e` already verifies your new `gateway` routes using `test-compose.yaml` before images are built.';

  return (
    <DiagramCard
      title="CI/CD Flow With Dedicated Gateway"
      modes={[
        { key: 'pr', label: 'Pull Request Checks' },
        { key: 'main', label: 'Merge to main → EC2' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 225" ariaLabel="GitHub Actions CI/CD workflow running Playwright E2E through gateway and publishing 3 GHCR images">
        <SvgNodeBox x={20} y={24} width={244} height={176} tone="edge" />
        <text x={142} y={56} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>1. Test Jobs</text>
        <text x={142} y={86} textAnchor="middle" fontSize={11.5} fill={p.textPrimary}>test-client + test-server</text>
        <text x={142} y={114} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.semantic.proxy.text}>test-e2e (test-compose.yaml)</text>
        <text x={142} y={138} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>Playwright → gateway :3000</text>
        <text x={142} y={176} textAnchor="middle" fontSize={11} fill={p.semantic.api.text}>Runs on every PR & push ✓</text>

        <path d="M 264 112 L 332 112" stroke={main ? p.semantic.api.main : p.semantic.neutral.border} strokeWidth={2} strokeDasharray={main ? 'none' : '5 4'} />

        <SvgNodeBox x={332} y={24} width={256} height={176} tone="proxy" plain={!main} strokeWidth={main ? 2 : 1.5} />
        <text x={460} y={56} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>2. publish-images (GHCR)</text>
        <text x={460} y={88} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>...-client:sha-xxxx</text>
        <text x={460} y={112} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>...-server:sha-xxxx</text>
        <text x={460} y={136} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fontWeight={700} fill={p.semantic.proxy.text}>...-gateway:sha-xxxx</text>
        <text x={460} y={176} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {main ? 'Builds & pushes all 3 images ✓' : 'Skipped on PR (main only)'}
        </text>

        <path d="M 588 112 L 656 112" stroke={main ? p.semantic.api.main : p.semantic.neutral.border} strokeWidth={2} strokeDasharray={main ? 'none' : '5 4'} />

        <SvgNodeBox x={656} y={24} width={244} height={176} tone="api" plain={!main} strokeWidth={main ? 2 : 1.5} />
        <text x={778} y={56} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.api.text}>3. deploy (EC2 :80)</text>
        <text x={778} y={88} textAnchor="middle" fontSize={11.5} fill={p.textPrimary}>scp prod-compose.yaml</text>
        <text x={778} y={114} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>Pulls all 3 images & up -d</text>
        <text x={778} y={140} textAnchor="middle" fontSize={11.5} fill={p.textSecondary}>curl localhost/api/health</text>
        <text x={778} y={176} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {main ? 'Stack live on EC2 :80 ✓' : 'Auto-rollback on failure'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T6DnsCacheDiagram() {
  const [mode, setMode] = useState('boot');
  const p = useSvgPalette();
  const stale = mode === 'stale';
  const res = mode === 'resolver';

  const caption = stale
    ? '**Trap triggered:** Recreating `server` moved it to `172.18.0.7`, while Nginx static `upstream` still caches `172.18.0.4` → `502 Bad Gateway`.'
    : res
      ? '**Fixed dynamically:** Using `resolver 127.0.0.11 valid=10s;` + a variable refreshes the DNS record after TTL expiry without reloading Nginx.'
      : '**At boot:** Both static `upstream` and Express share `172.18.0.4`. Recreate `server` (`up -d server`) to see static DNS break with `502`!';

  return (
    <DiagramCard
      title="Container IP Lookup: Static Upstream vs. Dynamic Resolver"
      modes={[
        { key: 'boot', label: '1. Stack Boot (Matched)' },
        { key: 'stale', label: '2. Server Recreated (Static 502!)' },
        { key: 'resolver', label: '3. Dynamic resolver 127.0.0.11 ✓' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 235" ariaLabel="Diagram comparing static startup DNS caching in Nginx OSS against dynamic resolver 127.0.0.11">
        <SvgNodeBox x={16} y={38} width={224} height={158} tone="proxy" />
        <text x={128} y={68} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>gateway (Nginx)</text>
        <text x={128} y={96} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>
          {res ? 'resolver 127.0.0.11 valid=10s' : 'upstream server_api'}
        </text>
        <text x={128} y={128} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fontWeight={700} fill={stale ? p.semantic.warn.text : p.semantic.api.text}>
          {stale ? 'Stale IP: 172.18.0.4 (DEAD)' : res ? 'Live lookup: 172.18.0.7' : 'Cached IP: 172.18.0.4'}
        </text>
        <text x={128} y={162} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {res ? 'Re-queries DNS every 10s' : 'Looked up once at startup'}
        </text>

        <path d="M 240 116 L 392 116" stroke={stale ? p.semantic.warn.main : p.semantic.api.main} strokeWidth={2.5} />
        <text x={316} y={102} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fontWeight={700} fill={stale ? p.semantic.warn.text : p.semantic.api.text}>
          {stale ? '→ 172.18.0.4 ❌' : res ? '→ asks 127.0.0.11' : '→ 172.18.0.4'}
        </text>

        <SvgNodeBox x={394} y={28} width={212} height={176} plain strokeWidth={1.5} />
        <text x={500} y={60} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.semantic.edge.text}>Docker DNS (127.0.0.11)</text>
        <text x={500} y={98} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fill={p.textPrimary}>
          {mode === 'boot' ? 'server → 172.18.0.4' : 'server → 172.18.0.7'}
        </text>
        <text x={500} y={132} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {res ? 'Returns updated IP ✓' : 'Bypassed after Nginx boot'}
        </text>
        <text x={500} y={166} textAnchor="middle" fontSize={11} fontWeight={700} fill={stale ? p.semantic.warn.text : p.semantic.api.text}>
          {stale ? 'Stale cache ignored new IP' : res ? 'Fresh route resolved' : 'Matched on boot'}
        </text>

        <path d="M 606 116 L 672 116" stroke={stale ? p.semantic.warn.main : p.semantic.api.main} strokeWidth={2.5} />

        <SvgNodeBox x={672} y={38} width={232} height={158} tone={stale ? 'warn' : 'api'} />
        <text x={788} y={68} textAnchor="middle" fontSize={13} fontWeight={700} fill={stale ? p.semantic.warn.text : p.semantic.api.text}>server container</text>
        <text x={788} y={102} textAnchor="middle" fontSize={12.5} fontFamily={p.fontMono} fontWeight={700} fill={p.textPrimary}>
          {mode === 'boot' ? 'Live IP: 172.18.0.4' : 'Live IP: 172.18.0.7'}
        </text>
        <text x={788} y={142} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={stale ? p.semantic.warn.text : p.semantic.api.text}>
          {stale ? '502 Connection Refused!' : res ? '200 OK · Self-healed ✓' : '200 OK · Reached ✓'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T9BufferingDiagram() {
  const [mode, setMode] = useState('off');
  const p = useSvgPalette();
  const on = mode === 'on';

  const caption = on
    ? '**With `proxy_buffering on;`:** Express hands the response to Nginx in milliseconds and serves new callers while Nginx handles the slow mobile download.'
    : '**Without buffering:** Express cannot close the backend response until the slow 3G client finishes downloading every byte (only disable `proxy_buffering off;` later if you add live SSE streams!).';

  return (
    <DiagramCard
      title="Express Socket Lock: Unbuffered vs. Buffered"
      modes={[
        { key: 'off', label: 'Unbuffered (proxy_buffering off)' },
        { key: 'on', label: 'Buffered (proxy_buffering on ✓)' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 225" ariaLabel="Comparison showing how proxy_buffering on releases Express sockets faster than direct streaming to slow clients">
        <SvgNodeBox x={20} y={34} width={210} height={156} tone="api" />
        <text x={125} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.api.text}>server:5000 (Express)</text>
        <text x={125} y={102} textAnchor="middle" fontSize={12} fontWeight={700} fill={on ? p.semantic.api.text : p.semantic.warn.text}>
          {on ? 'Released in 8ms! ✓' : 'Socket LOCKED 4.0s!'}
        </text>
        <text x={125} y={132} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {on ? 'Dumps response to Nginx tray' : 'Stuck waiting on client TCP acks'}
        </text>

        <path d="M 230 112 L 320 112" stroke={on ? p.semantic.api.main : p.semantic.warn.main} strokeWidth={2.5} />

        <SvgNodeBox x={320} y={34} width={280} height={156} tone="proxy" />
        <text x={460} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>gateway (Nginx Buffer Tray)</text>
        <text x={460} y={102} textAnchor="middle" fontSize={12} fontFamily={p.fontMono} fill={on ? p.semantic.proxy.text : p.semantic.warn.text}>
          {on ? 'Holds full 200 KB in RAM' : 'Pass-through only (no tray)'}
        </text>
        <text x={460} y={134} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {on ? 'Trickles bytes out to phone slowly' : 'Node paces down to slowest phone'}
        </text>

        <path d="M 600 112 L 690 112" stroke={on ? p.semantic.proxy.main : p.semantic.warn.main} strokeWidth={2.5} />

        <SvgNodeBox x={690} y={34} width={210} height={156} tone="edge" />
        <text x={795} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>Slow 3G Phone</text>
        <text x={795} y={102} textAnchor="middle" fontSize={12} fill={p.textPrimary}>Downloads over 4.0s</text>
        <text x={795} y={132} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Slow TCP window</text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T12CacheSplitDiagram() {
  const [mode, setMode] = useState('broken');
  const p = useSvgPalette();
  const split = mode === 'split';

  const caption = split
    ? '**Clean deploy:** `no-cache` forces quick HTML revalidation (`200` on new deploy, `304` otherwise), then hashed `/assets/` cache for 1 year safely.'
    : '**If HTML is cached long-term:** Returning browsers read stale `index.html` from disk pointing at old deleted bundle filenames after an EC2 rollout.';

  return (
    <DiagramCard
      title="Deploy Cache Trace: Stale HTML Crash vs. Clean Split"
      modes={[
        { key: 'broken', label: 'Broken: HTML Cached 1yr ❌' },
        { key: 'split', label: 'Split: no-cache HTML + immutable /assets/ ✓' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 235" ariaLabel="Diagram showing why caching index.html causes 404 errors after deploy whereas no-cache HTML with immutable assets works seamlessly">
        <SvgNodeBox x={20} y={34} width={228} height={166} tone="edge" />
        <text x={134} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>Browser Reloads App</text>
        <text x={134} y={98} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>GET /index.html</text>
        <text x={134} y={130} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={split ? p.semantic.api.text : p.semantic.warn.text}>
          {split ? 'ETag checked (new Z9Y8)!' : 'Uses OLD cached HTML!'}
        </text>
        <text x={134} y={162} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textSecondary}>
          {split ? 'Asks for /assets/new-Z9Y8.js' : 'Asks for /assets/old-A1B2.js'}
        </text>

        <path d="M 248 117 L 352 117" stroke={split ? p.semantic.api.main : p.semantic.warn.main} strokeWidth={2.5} />

        <SvgNodeBox x={352} y={34} width={246} height={166} tone="proxy" />
        <text x={475} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.proxy.text}>gateway Cache Policy</text>
        <text x={475} y={102} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={split ? p.semantic.api.text : p.semantic.warn.text}>
          {split ? '/: Cache-Control: no-cache ✓' : '/: max-age=31536000 (Bug!)'}
        </text>
        <text x={475} y={134} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.semantic.static.text}>^~ /assets/: immutable</text>
        <text x={475} y={168} textAnchor="middle" fontSize={11} fill={p.textSecondary}>
          {split ? 'Revalidates HTML on every visit' : 'Never checked if index.html changed'}
        </text>

        <path d="M 598 117 L 672 117" stroke={split ? p.semantic.api.main : p.semantic.warn.main} strokeWidth={2.5} />

        <SvgNodeBox x={672} y={34} width={228} height={166} tone={split ? 'api' : 'warn'} />
        <text x={786} y={66} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.textPrimary}>New Deploy (client:80)</text>
        <text x={786} y={100} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>Has /assets/new-Z9Y8.js</text>
        <text x={786} y={136} textAnchor="middle" fontSize={12} fontWeight={700} fill={split ? p.semantic.api.text : p.semantic.warn.text}>
          {split ? 'new-Z9Y8.js FOUND (200 OK) ✓' : 'old-A1B2.js MISSING ❌'}
        </text>
        <text x={786} y={166} textAnchor="middle" fontSize={11} fill={split ? p.semantic.api.text : p.semantic.warn.text}>
          {split ? 'Future visits read Z9Y8 from disk 1yr' : 'User hits blank broken screen!'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}

export function T13AddHeaderDiagram() {
  const [mode, setMode] = useState('drop');
  const p = useSvgPalette();
  const safe = mode === 'safe';

  const caption = safe
    ? '**Inheritance-safe pattern:** Repeating shared security headers via `include` inside any `location` with `add_header` prevents silent drops.'
    : '**Trap:** Adding any `add_header` in `location ^~ /assets/` silently cancels every `add_header` written at the `server {}` level.';

  return (
    <DiagramCard
      title="Nginx Block Inheritance: Why Security Headers Disappear"
      modes={[
        { key: 'drop', label: 'Trap: Location Overrides All ❌' },
        { key: 'safe', label: 'Fix: Shared include Snippet ✓' },
      ]}
      activeMode={mode}
      onModeChange={setMode}
      caption={caption}
    >
      <SvgCanvas viewBox="0 0 920 235" ariaLabel="Diagram explaining Nginx add_header inheritance override between server block and location block">
        <SvgNodeBox x={20} y={24} width={260} height={186} tone="edge" />
        <text x={150} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.edge.text}>server {'{}'} Block</text>
        <text x={150} y={88} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>add_header X-Content-Type-Options</text>
        <text x={150} y={108} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>&quot;nosniff&quot; always;</text>
        <text x={150} y={148} textAnchor="middle" fontSize={11} fill={p.textSecondary}>Inherited ONLY if child defines</text>
        <text x={150} y={166} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.textSecondary}>ZERO add_header lines</text>

        <path d="M 280 117 L 354 117" stroke={safe ? p.semantic.api.main : p.semantic.warn.main} strokeWidth={2.5} strokeDasharray={safe ? 'none' : '5 4'} />

        <SvgNodeBox x={354} y={24} width={268} height={186} tone="static" />
        <text x={488} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.semantic.static.text}>location ^~ /assets/</text>
        <text x={488} y={88} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.textPrimary}>add_header Cache-Control</text>
        <text x={488} y={108} textAnchor="middle" fontSize={11} fontFamily={p.fontMono} fill={p.textPrimary}>&quot;max-age=31536000, immutable&quot;;</text>
        <text x={488} y={154} textAnchor="middle" fontSize={11} fontWeight={700} fill={safe ? p.semantic.api.text : p.semantic.warn.text}>
          {safe ? '+ include security_headers.conf ✓' : 'Child re-declares array → wipes parent!'}
        </text>

        <path d="M 622 117 L 672 117" stroke={p.semantic.proxy.main} strokeWidth={2.5} />

        <SvgNodeBox x={672} y={24} width={228} height={186} tone={safe ? 'api' : 'warn'} />
        <text x={786} y={54} textAnchor="middle" fontSize={13} fontWeight={700} fill={p.textPrimary}>Sent to Browser</text>
        <text x={786} y={94} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fill={p.semantic.api.text}>Cache-Control: immutable ✓</text>
        <text x={786} y={132} textAnchor="middle" fontSize={11.5} fontFamily={p.fontMono} fontWeight={700} fill={safe ? p.semantic.api.text : p.semantic.warn.text}>
          {safe ? 'nosniff header PRESERVED ✓' : 'nosniff header DROPPED! ❌'}
        </text>
        <text x={786} y={168} textAnchor="middle" fontSize={11} fill={safe ? p.semantic.api.text : p.semantic.warn.text}>
          {safe ? 'Cache-Control AND security headers active' : 'Silent security regression on /assets/'}
        </text>
      </SvgCanvas>
    </DiagramCard>
  );
}
