import { useTheme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { MONO_FONT_FAMILY, UI_FONT_FAMILY } from '../../theme';
import type { SemanticTone } from '../../types';

export function useSvgPalette() {
  const theme = useTheme();
  const pal = (theme.vars ?? theme).palette;
  return {
    semantic: pal.semantic,
    paper: pal.background.paper,
    subtle: pal.semantic.surfaceSubtle,
    textPrimary: pal.text.primary,
    textSecondary: pal.text.secondary,
    divider: pal.divider,
    fontUi: UI_FONT_FAMILY,
    fontMono: MONO_FONT_FAMILY,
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
  rx = 10,
  strokeWidth = 2,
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
