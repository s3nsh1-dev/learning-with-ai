import { Box, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { BAR_CHARTS } from '../../data/diagrams';
import { RichText } from '../RichText';
import { DiagramCard } from './DiagramCard';

export function BarComparison({ chartId }: { chartId: string }) {
  const config = BAR_CHARTS[chartId];
  const [activeKey, setActiveKey] = useState(config?.modes[0]?.key ?? '');

  if (!config) return null;
  const activeMode = config.modes.find((mode) => mode.key === activeKey) ?? config.modes[0];
  if (!activeMode) return null;

  return (
    <DiagramCard
      title={activeMode.panelTitle}
      modes={config.modes.map((m) => ({ key: m.key, label: m.buttonLabel }))}
      activeMode={activeMode.key}
      onModeChange={setActiveKey}
      caption={activeMode.caption}
    >
      <Stack spacing={2.25} sx={{ py: 0.5 }}>
        {activeMode.bars.map((bar, idx) => (
          <Box key={idx} sx={{ opacity: bar.dimmed ? 0.5 : 1, transition: 'opacity 0.2s ease' }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={0.5}
              sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'baseline' }, mb: 0.75 }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                <RichText text={bar.label} />
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                {bar.metaValue}
              </Typography>
            </Stack>

            <Box
              role="img"
              aria-label={bar.ariaLabel ?? `${bar.label}: ${bar.barText}`}
              sx={(theme) => {
                const t = theme.vars ?? theme;
                return {
                  width: '100%',
                  minHeight: 34,
                  borderRadius: 1.5,
                  bgcolor: t.palette.semantic.surfaceSubtle,
                  border: `1px solid ${t.palette.divider}`,
                  p: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                };
              }}
            >
              <Box
                sx={(theme) => {
                  const sem = (theme.vars ?? theme).palette.semantic[bar.tone];
                  return {
                    width: `${bar.percent}%`,
                    minWidth: 'fit-content',
                    px: 1.5,
                    py: 0.45,
                    borderRadius: 1,
                    bgcolor: sem.soft,
                    border: `1px solid ${sem.border}`,
                    color: sem.text,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    transition: 'width 0.25s ease',
                  };
                }}
              >
                {bar.barText}
              </Box>
            </Box>
          </Box>
        ))}
      </Stack>
    </DiagramCard>
  );
}
