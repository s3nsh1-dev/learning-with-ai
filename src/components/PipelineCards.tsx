import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { PipelineBlock, SemanticTone } from '@/types';
import { RichText } from './RichText';

function toneVariant(tone?: SemanticTone) {
  switch (tone) {
    case 'warn':
      return 'destructive';
    case 'edge':
    case 'api':
      return 'default';
    case 'proxy':
    case 'static':
      return 'secondary';
    default:
      return 'outline';
  }
}

export function PipelineCards({ block }: { block: PipelineBlock }) {
  const colsClass =
    block.nodes.length >= 4
      ? 'sm:grid-cols-2 lg:grid-cols-4'
      : block.nodes.length === 3
        ? 'md:grid-cols-3'
        : 'md:grid-cols-2';

  return (
    <div className={`grid gap-3 ${colsClass}`}>
      {block.nodes.map((node, idx) => (
        <Card key={idx} size="sm" className="h-full">
          <CardContent className="flex flex-col gap-2">
            <Badge variant={toneVariant(node.tone)}>{node.eyebrow}</Badge>
            <div className="text-sm font-semibold text-foreground">
              <RichText text={node.title} />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <RichText text={node.description} />
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
