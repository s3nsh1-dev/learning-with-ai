import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { CalloutBlock } from '@/types';
import { RichText } from './RichText';

export function Callout({ block }: { block: CalloutBlock }) {
  const Icon =
    block.severity === 'warning'
      ? AlertTriangle
      : block.severity === 'success'
        ? CheckCircle2
        : Info;

  return (
    <Alert variant={block.severity === 'warning' ? 'destructive' : 'default'}>
      <Icon aria-hidden="true" />
      <AlertTitle>
        <RichText text={block.title} />
      </AlertTitle>
      <AlertDescription>
        <RichText text={block.body} />
      </AlertDescription>
    </Alert>
  );
}
