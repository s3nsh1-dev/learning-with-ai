import type { ReactNode } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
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
    <Card className="gap-0 py-0" role="figure">
      <CardHeader className="flex flex-col gap-3 border-b bg-muted/40 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="text-sm font-semibold">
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
          className="flex-wrap justify-start sm:justify-end"
        >
          {modes.map((mode) => (
            <ToggleGroupItem key={mode.key} value={mode.key} aria-pressed={activeMode === mode.key}>
              {mode.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardHeader>

      <CardContent className="overflow-x-auto p-4 sm:p-5">{children}</CardContent>

      <CardFooter className="border-t bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        <p className="leading-relaxed">
          <RichText text={caption} />
        </p>
      </CardFooter>
    </Card>
  );
}
