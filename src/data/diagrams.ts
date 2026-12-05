import type { SemanticTone } from '../types';

export interface BarItem {
  label: string;
  metaValue: string;
  barText: string;
  percent: number;
  tone: SemanticTone;
  dimmed?: boolean;
  ariaLabel?: string;
}

export interface BarChartMode {
  key: string;
  buttonLabel: string;
  panelTitle: string;
  caption: string;
  bars: BarItem[];
}

export interface BarChartConfig {
  id: string;
  modes: BarChartMode[];
}

export const BAR_CHARTS: Record<string, BarChartConfig> = {
  't3-footprint': {
    id: 't3-footprint',
    modes: [
      {
        key: 'old',
        buttonLabel: 'Highlight Before (Node + Vite)',
        panelTitle: 'OLD client image: node:24-bookworm-slim (~180+ MB runtime)',
        caption:
          '**Before:** Shipping Node 24 + `vite preview` in production adds unnecessary runtime weight and mixes frontend assets with API proxying.',
        bars: [
          {
            label: 'Before: `node:24-bookworm-slim` runtime',
            metaValue: 'Node + vite preview (:3000)',
            barText: '~180+ MB',
            percent: 92,
            tone: 'warn',
            ariaLabel: 'Before Node 24 runtime image size around 180 megabytes',
          },
          {
            label: 'After: `nginx:stable-alpine` static only (zero Node runtime)',
            metaValue: '~75% smaller · internal :80',
            barText: '~45 MB',
            percent: 25,
            tone: 'api',
            dimmed: true,
            ariaLabel: 'After Alpine Nginx static image size around 45 megabytes',
          },
        ],
      },
      {
        key: 'new',
        buttonLabel: 'Highlight After (Static Alpine)',
        panelTitle: 'NEW client image: nginx:stable-alpine (~45 MB, zero Node runtime)',
        caption:
          '**After:** Pure static Alpine Nginx (~45 MB) drops Node from production and decouples proxy/TLS edits cleanly into 0.4s `gateway` rebuilds.',
        bars: [
          {
            label: 'Before: `node:24-bookworm-slim` runtime',
            metaValue: 'Node + vite preview (:3000)',
            barText: '~180+ MB',
            percent: 92,
            tone: 'warn',
            dimmed: true,
            ariaLabel: 'Before Node 24 runtime image size around 180 megabytes',
          },
          {
            label: 'After: `nginx:stable-alpine` static only (zero Node runtime)',
            metaValue: '~75% smaller · internal :80',
            barText: '~45 MB',
            percent: 25,
            tone: 'api',
            ariaLabel: 'After Alpine Nginx static image size around 45 megabytes',
          },
        ],
      },
    ],
  },
  't8-waterfall': {
    id: 't8-waterfall',
    modes: [
      {
        key: 'fast',
        buttonLabel: '1. Fast API',
        panelTitle: 'Scenario 1: Healthy API Request (Postgres fast)',
        caption:
          '**Healthy:** Both total time (`14ms`) and Express time (`9ms`) are tiny—Express and Postgres are fast.',
        bars: [
          {
            label: '`$request_time` (Total end-to-end seen by gateway)',
            metaValue: '0.014 s',
            barText: '14 ms',
            percent: 14,
            tone: 'api',
          },
          {
            label: '`$upstream_response_time` (Express + Postgres processing time)',
            metaValue: '0.009 s',
            barText: '9 ms',
            percent: 10,
            tone: 'api',
          },
        ],
      },
      {
        key: 'slowdb',
        buttonLabel: '2. Slow DB Query',
        panelTitle: 'Scenario 2: Slow DB Query inside Express / Postgres',
        caption:
          '**Express/Postgres bottleneck:** Because `$upstream_response_time` (`1.852s`) nearly equals `$request_time`, look inside Express SQL queries—not Nginx.',
        bars: [
          {
            label: '`$request_time` (Total end-to-end seen by gateway)',
            metaValue: '1.860 s',
            barText: '1860 ms',
            percent: 78,
            tone: 'warn',
          },
          {
            label: '`$upstream_response_time` (Express + Postgres processing time)',
            metaValue: '1.852 s',
            barText: '1852 ms',
            percent: 76,
            tone: 'warn',
          },
        ],
      },
      {
        key: 'slowclient',
        buttonLabel: '3. Slow Client Network',
        panelTitle: 'Scenario 3: Fast Express + Slow 3G Client Download',
        caption:
          '**Client network lag:** Express answered in just `11ms`! The `2.4s` total time is the user\'s slow mobile link downloading through Nginx buffers.',
        bars: [
          {
            label: '`$request_time` (Total end-to-end seen by gateway)',
            metaValue: '2.410 s',
            barText: '2410 ms',
            percent: 94,
            tone: 'warn',
          },
          {
            label: '`$upstream_response_time` (Express + Postgres processing time)',
            metaValue: '0.011 s',
            barText: '11 ms',
            percent: 12,
            tone: 'api',
          },
        ],
      },
    ],
  },
  't11-gzip': {
    id: 't11-gzip',
    modes: [
      {
        key: 'off',
        buttonLabel: '1. Missing gzip_proxied any',
        panelTitle: 'Without gzip_proxied any: Proxied JS & JSON Ship Raw!',
        caption:
          '**Proxied trap:** Even with `gzip on;`, Nginx skips compressing responses received via `proxy_pass` unless `gzip_proxied any;` is present.',
        bars: [
          {
            label: 'Vite Bundle (`/assets/index-*.js` proxied from `client:80`)',
            metaValue: '192 KB (Raw)',
            barText: '192 KB uncompressed',
            percent: 92,
            tone: 'warn',
          },
          {
            label: 'API Todo List (`/api/todos` proxied from `server:5000`)',
            metaValue: '64 KB (Raw)',
            barText: '64 KB uncompressed',
            percent: 56,
            tone: 'warn',
          },
        ],
      },
      {
        key: 'on',
        buttonLabel: '2. gzip on + gzip_proxied any ✓',
        panelTitle: 'With gzip on + gzip_proxied any: ~70% Bandwidth Saved ✓',
        caption:
          '**Compressed cleanly:** With `gzip_proxied any;`, `gateway` compresses both `client:80` bundles and `server:5000` JSON before EC2 egress.',
        bars: [
          {
            label: 'Vite Bundle (`/assets/index-*.js` proxied from `client:80`)',
            metaValue: '54 KB (gzipped -72%)',
            barText: '54 KB gzipped',
            percent: 28,
            tone: 'api',
          },
          {
            label: 'API Todo List (`/api/todos` proxied from `server:5000`)',
            metaValue: '17 KB (gzipped -73%)',
            barText: '17 KB gzipped',
            percent: 18,
            tone: 'api',
          },
        ],
      },
    ],
  },
};
