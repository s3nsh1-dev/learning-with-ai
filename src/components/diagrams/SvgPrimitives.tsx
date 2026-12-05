import { useTheme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import type { SemanticTone } from '../../types';

interface SvgTone {
  main: string;
  soft: string;
  border: string;
  text: string;
}

function makeTone(main: string, paper: string): SvgTone {
  return {
    main,
    soft: `color-mix(in srgb, ${main} 12%, ${paper})`,
    border: main,
    text: main,
  };
}

export function useSvgPalette() {
  const theme = useTheme();
  const pal = (theme.vars ?? theme).palette;
  const paper = pal.background.paper;

  return {
    semantic: {
      edge: makeTone(pal.primary.main, paper),
      proxy: makeTone(pal.info.main, paper),
      static: makeTone(pal.secondary.main, paper),
      api: makeTone(pal.success.main, paper),
      warn: makeTone(pal.error.main, paper),
      neutral: {
        main: pal.text.secondary,
        soft: pal.action.hover,
        border: pal.divider,
        text: pal.text.primary,
      },
    },
    paper,
    subtle: pal.action.hover,
    textPrimary: pal.text.primary,
    textSecondary: pal.text.secondary,
    divider: pal.divider,
    fontUi: theme.typography.fontFamily ?? 'sans-serif',
    fontMono: '"JetBrains Mono", ui-monospace, monospace',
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
