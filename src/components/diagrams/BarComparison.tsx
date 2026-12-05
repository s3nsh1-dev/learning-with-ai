import { Card, CardContent, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { BAR_CHARTS } from '../../data/diagrams';
import type { SemanticTone } from '../../types';
import { RichText } from '../RichText';
import { DiagramCard } from './DiagramCard';

function toneColor(tone: SemanticTone) {
  switch (tone) {
    case 'edge':
      return 'primary';
    case 'proxy':
      return 'info';
    case 'static':
      return 'secondary';
    case 'api':
      return 'success';
    case 'warn':
      return 'error';
    default:
      return 'inherit';
  }
}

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
      <Stack spacing={2}>
        {activeMode.bars.map((bar, idx) => {
          const color = toneColor(bar.tone);
          return (
            <Card key={idx} variant="outlined" sx={{ opacity: bar.dimmed ? 0.55 : 1 }}>
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
                  >
                    <Typography variant="body2">
                      <RichText text={bar.label} />
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Chip
                        size="small"
                        label={bar.barText}
                        color={color === 'inherit' ? 'default' : color}
                        variant={bar.dimmed ? 'outlined' : 'filled'}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {bar.metaValue}
                      </Typography>
                    </Stack>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={bar.percent}
                    color={color}
                    aria-label={bar.ariaLabel ?? `${bar.label}: ${bar.barText}`}
                  />
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Stack>
    </DiagramCard>
  );
}
