import { Badge, Card, CardContent } from '@/UI/UX';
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
      ? 'pipeline-grid--4'
      : block.nodes.length === 3
        ? 'pipeline-grid--3'
        : 'pipeline-grid--2';

  return (
    <div className={`pipeline-grid ${colsClass}`}>
      {block.nodes.map((node, idx) => (
        <Card key={idx} size="sm" className="pipeline-card">
          <CardContent className="pipeline-card-content">
            <Badge variant={toneVariant(node.tone)}>{node.eyebrow}</Badge>
            <div className="pipeline-title">
              <RichText text={node.title} />
            </div>
            <p className="pipeline-desc">
              <RichText text={node.description} />
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
