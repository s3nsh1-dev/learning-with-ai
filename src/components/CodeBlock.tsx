import { Check, Copy, Terminal } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Badge, Button, Card, CardContent, toast } from '@/UI/UX';
import type { CodeBlockData } from '@/types';

function legacyCopyText(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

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
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(block.code);
        } catch {
          if (!legacyCopyText(block.code)) {
            throw new Error('Copy unsupported');
          }
        }
      } else if (!legacyCopyText(block.code)) {
        throw new Error('Copy unsupported');
      }
      setCopyStatus('copied');
      toast.success(`Copied ${block.filename}`);
    } catch {
      setCopyStatus('failed');
      toast.error(`Failed to copy ${block.filename}`);
    }
  };

  return (
    <Card className="code-card">
      <div className="code-header">
        <div className="code-meta">
          <Terminal className="code-terminal-icon" aria-hidden="true" />
          <span id={labelId} className="code-filename">
            {block.filename}
          </span>
          <Badge variant="outline" className="code-lang-badge">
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
          {copyStatus === 'copied' ? <Check className="code-copy-check" /> : <Copy />}
          <span>{copyStatus === 'copied' ? 'Copied' : copyStatus === 'failed' ? 'Failed' : 'Copy'}</span>
        </Button>
      </div>

      <CardContent className="code-body">
        <pre role="region" aria-labelledby={labelId} tabIndex={0} className="code-pre">
          <code>{block.code}</code>
        </pre>
      </CardContent>
    </Card>
  );
}
