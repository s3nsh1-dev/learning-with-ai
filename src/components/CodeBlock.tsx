import { Check, Copy, Terminal } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { CodeBlockData } from '@/types';

export function CodeBlock({ block }: { block: CodeBlockData }) {
  const generatedId = useId();
  const labelId = block.id ?? generatedId;
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 1600);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopyStatus('copied');
      toast.success(`Copied ${block.filename}`);
    } catch {
      setCopyStatus('failed');
      toast.error(`Failed to copy ${block.filename}`);
    }
  };

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/50 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Terminal className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span id={labelId} className="truncate font-mono text-xs font-medium text-foreground">
            {block.filename}
          </span>
          <Badge variant="outline" className="font-mono text-[11px]">
            {block.language}
          </Badge>
        </div>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={handleCopy}
          aria-label={`Copy ${block.filename}`}
        >
          {copyStatus === 'copied' ? <Check className="text-emerald-600" /> : <Copy />}
          <span>{copyStatus === 'copied' ? 'Copied' : copyStatus === 'failed' ? 'Failed' : 'Copy'}</span>
        </Button>
      </div>

      <CardContent className="p-0">
        <pre
          role="region"
          aria-labelledby={labelId}
          tabIndex={0}
          className="overflow-x-auto bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100 sm:text-sm"
        >
          <code>{block.code}</code>
        </pre>
      </CardContent>
    </Card>
  );
}
