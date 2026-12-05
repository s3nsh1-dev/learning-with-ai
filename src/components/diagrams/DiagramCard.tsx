import {
  Card,
  CardContent,
  CardHeader,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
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
    <Card component="figure" variant="outlined" sx={{ m: 0 }}>
      <CardHeader
        title={<RichText text={title} />}
        slotProps={{ title: { variant: 'subtitle1' } }}
        action={
          <ToggleButtonGroup
            exclusive
            size="small"
            color="primary"
            value={activeMode}
            onChange={(_, val: string | null) => {
              if (val !== null) onModeChange(val);
            }}
          >
            {modes.map((mode) => (
              <ToggleButton key={mode.key} value={mode.key} aria-pressed={activeMode === mode.key}>
                {mode.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        }
        sx={{ flexWrap: 'wrap', gap: 1 }}
      />
      <Divider />
      <CardContent sx={{ overflowX: 'auto' }}>{children}</CardContent>
      <Divider />
      <CardContent component="figcaption">
        <Typography variant="body2" color="text.secondary">
          <RichText text={caption} />
        </Typography>
      </CardContent>
    </Card>
  );
}
