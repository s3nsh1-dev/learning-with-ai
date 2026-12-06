import { useTheme } from '@/components/ThemeProvider';
import type { ReactNode } from 'react';
import type { SemanticTone } from '@/types';

const LIGHT_TONES: Record<SemanticTone, { main: string; soft: string; border: string; text: string }> = {
  edge: { main: '#2563eb', soft: '#eff6ff', border: '#93c5fd', text: '#1e40af' },
  proxy: { main: '#0891b2', soft: '#ecfeff', border: '#67e8f9', text: '#155e75' },
  static: { main: '#7c3aed', soft: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  api: { main: '#059669', soft: '#ecfdf5', border: '#6ee7b7', text: '#065f46' },
  warn: { main: '#dc2626', soft: '#fef2f2', border: '#fca5a5', text: '#991b1b' },
  neutral: { main: '#64748b', soft: '#f8fafc', border: '#cbd5e1', text: '#334155' },
};

const DARK_TONES: Record<SemanticTone, { main: string; soft: string; border: string; text: string }> = {
  edge: { main: '#60a5fa', soft: '#172554', border: '#2563eb', text: '#bfdbfe' },
  proxy: { main: '#22d3ee', soft: '#083344', border: '#0891b2', text: '#a5f3fc' },
  static: { main: '#a78bfa', soft: '#2e1065', border: '#7c3aed', text: '#ddd6fe' },
  api: { main: '#34d399', soft: '#064e3b', border: '#059669', text: '#a7f3d0' },
  warn: { main: '#fb923c', soft: '#431407', border: '#ea580c', text: '#fed7aa' },
  neutral: { main: '#94a3b8', soft: '#18181b', border: '#3f3f46', text: '#e4e4e7' },
};

export function useSvgPalette() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return {
    semantic: isDark ? DARK_TONES : LIGHT_TONES,
    paper: 'var(--card)',
    subtle: 'var(--muted)',
    textPrimary: 'var(--foreground)',
    textSecondary: 'var(--muted-foreground)',
    divider: 'var(--border)',
    fontUi: 'var(--font-sans)',
    fontMono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  };
}

export function SvgCanvas({
  viewBox,
  minWidth = 680,
  ariaLabel,
  children,
}: {
  viewBox: string;
  minWidth?: number;
  ariaLabel: string;
  children: ReactNode;
}) {
  const p = useSvgPalette();
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', minWidth, height: 'auto', display: 'block', fontFamily: p.fontUi }}
    >
      {children}
    </svg>
  );
}

export function SvgArrowMarkers({ idPrefix }: { idPrefix: string }) {
  const p = useSvgPalette();
  const tones: SemanticTone[] = ['edge', 'proxy', 'static', 'api', 'warn', 'neutral'];
  return (
    <defs>
      {tones.map((tone) => (
        <marker
          key={tone}
          id={`${idPrefix}-${tone}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0 1.5 L8 5 L0 8.5Z" fill={p.semantic[tone].main} />
        </marker>
      ))}
    </defs>
  );
}

export function SvgNodeBox({
  x,
  y,
  width,
  height,
  tone = 'neutral',
  plain = false,
  rx = 8,
  strokeWidth = 1.5,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: SemanticTone;
  plain?: boolean;
  rx?: number;
  strokeWidth?: number;
}) {
  const p = useSvgPalette();
  const token = p.semantic[tone];
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={rx}
      fill={plain ? p.paper : token.soft}
      stroke={plain ? p.divider : token.border}
      strokeWidth={strokeWidth}
    />
  );
}
