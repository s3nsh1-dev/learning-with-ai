import { FileCode2, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { LessonStep, StepContentBlock } from '@/types';
import { Callout } from './Callout';
import { CodeBlock } from './CodeBlock';
import { DataTable } from './DataTable';
import { DiffCards } from './DiffCards';
import { DiagramView } from './diagrams/DiagramView';
import { PipelineCards } from './PipelineCards';
import { RichText } from './RichText';

function BlockRenderer({ block }: { block: StepContentBlock }) {
  switch (block.kind) {
    case 'diff':
      return <DiffCards block={block} />;
    case 'table':
      return <DataTable table={block} />;
    case 'pipeline':
      return <PipelineCards block={block} />;
    case 'code':
      return <CodeBlock block={block} />;
    case 'diagram':
      return <DiagramView diagramId={block.diagramId} />;
    case 'callout':
      return <Callout block={block} />;
    case 'prose':
      return (
        <div className="space-y-2.5">
          {block.heading && (
            <h4 className="text-sm font-semibold text-foreground">
              <RichText text={block.heading} />
            </h4>
          )}
          {block.paragraphs?.map((p, idx) => (
            <p key={idx} className="text-sm leading-7 text-foreground sm:text-[15px]">
              <RichText text={p} />
            </p>
          ))}
          {block.items && block.items.length > 0 && (
            <ul
              className={`space-y-1.5 pl-5 text-sm leading-relaxed text-foreground sm:text-[15px] ${
                block.listType === 'ol' ? 'list-decimal' : 'list-disc'
              }`}
            >
              {block.items.map((item, idx) => (
                <li key={idx}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    case 'grid':
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {block.items.map((item, idx) => (
            <BlockRenderer key={idx} block={item} />
          ))}
        </div>
      );
  }
}

export function StepCard({ step }: { step: LessonStep }) {
  return (
    <li className="list-none">
      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
            >
              {step.stepNumber}
            </span>
            <CardTitle className="text-base font-semibold sm:text-lg">
              <h3>
                <RichText text={step.title} />
              </h3>
            </CardTitle>
          </div>

          {step.target && (
            <Badge variant="outline" className="gap-1 font-mono text-xs">
              <FileCode2 className="size-3" aria-hidden="true" />
              <span>{step.target}</span>
            </Badge>
          )}
        </CardHeader>

        <Separator />

        <CardContent className="space-y-4 p-4 sm:p-5">
          {step.why && (
            <Alert className="bg-muted/40">
              <Info aria-hidden="true" />
              <AlertDescription className="text-foreground">
                <strong className="font-semibold">Why: </strong>
                <RichText text={step.why} />
              </AlertDescription>
            </Alert>
          )}

          {step.blocks.map((block, idx) => (
            <BlockRenderer key={idx} block={block} />
          ))}
        </CardContent>
      </Card>
    </li>
  );
}
