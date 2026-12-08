import type { ReactNode } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, ToggleGroup, ToggleGroupItem } from '@/UI/UX';
import { RichText } from '@/components/RichText';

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
    <Card className="diagram-card" role="figure">
      <CardHeader className="diagram-header">
        <CardTitle className="diagram-title">
          <RichText text={title} />
        </CardTitle>

        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={1}
          value={activeMode}
          onValueChange={(val) => {
            if (val) onModeChange(val);
          }}
          className="diagram-toggle-group"
        >
          {modes.map((mode) => (
            <ToggleGroupItem key={mode.key} value={mode.key} aria-pressed={activeMode === mode.key}>
              {mode.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardHeader>

      <CardContent className="diagram-content">{children}</CardContent>

      <CardFooter className="diagram-footer">
        <p className="diagram-caption">
          <RichText text={caption} />
        </p>
      </CardFooter>
    </Card>
  );
}
