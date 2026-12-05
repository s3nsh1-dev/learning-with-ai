import { Box, Card, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { RichText } from '../RichText';

export interface DiagramModeOption {
  key: string;
  label: string;
}

interface DiagramCardProps {
  title: string;
  modes: DiagramModeOption[];
  activeMode: string;
  onModeChange: (nextMode: string) => void;
  caption: string;
  children: ReactNode;
}

export function DiagramCard({
  title,
  modes,
  activeMode,
  onModeChange,
  caption,
  children,
}: DiagramCardProps) {
  return (
    <Card component="figure" sx={{ m: 0, overflow: 'hidden', borderRadius: 2, bgcolor: 'background.paper' }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={(theme) => ({
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
          px: 2.25,
          py: 1.5,
          bgcolor: (theme.vars ?? theme).palette.semantic.surfaceSubtle,
          borderBottom: `1px solid ${(theme.vars ?? theme).palette.divider}`,
        })}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
          <RichText text={title} />
        </Typography>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={activeMode}
          onChange={(_, val: string | null) => {
            if (val !== null) onModeChange(val);
          }}
          sx={{ flexWrap: 'wrap', gap: 0.75, flexShrink: 0 }}
        >
          {modes.map((mode) => (
            <ToggleButton
              key={mode.key}
              value={mode.key}
              aria-pressed={activeMode === mode.key}
              sx={(theme) => {
                const t = theme.vars ?? theme;
                return {
                  px: 1.5,
                  py: 0.5,
                  fontSize: '0.78rem',
                  whiteSpace: 'nowrap',
                  borderRadius: '8px !important',
                  border: `1px solid ${t.palette.divider} !important`,
                  '&.Mui-selected': {
                    bgcolor: t.palette.semantic.proxy.soft,
                    color: t.palette.semantic.proxy.text,
                    borderColor: `${t.palette.semantic.proxy.border} !important`,
                    fontWeight: 700,
                  },
                };
              }}
            >
              {mode.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <Box sx={{ overflowX: 'auto', p: { xs: 1.5, sm: 2.25 }, bgcolor: 'background.paper' }}>
        {children}
      </Box>

      <Box
        component="figcaption"
        sx={(theme) => ({
          px: 2.25,
          py: 1.35,
          bgcolor: (theme.vars ?? theme).palette.semantic.surfaceSubtle,
          borderTop: `1px solid ${(theme.vars ?? theme).palette.divider}`,
        })}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          <RichText text={caption} />
        </Typography>
      </Box>
    </Card>
  );
}
