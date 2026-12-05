import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

const INLINE_RE =
  /(`[^`]+`|\[[^\]]+\]\(\/[^\s)]+\)|\*\*[^*]+\*\*|(?:^|(?<=[\s(—–:]))\*[^\s*][^*]*?[^\s*]\*(?=[\s.,;:!?)]|$))/g;

function renderText(input: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let partIdx = 0;

  for (const match of input.matchAll(INLINE_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      nodes.push(<Fragment key={`${keyPrefix}-t-${partIdx++}`}>{input.slice(lastIndex, idx)}</Fragment>);
    }

    const token = match[0];
    const key = `${keyPrefix}-m-${partIdx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.87em] font-medium text-foreground"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[') && token.includes('](/')) {
      const splitIdx = token.indexOf('](');
      const label = token.slice(1, splitIdx);
      const to = token.slice(splitIdx + 2, -1);
      nodes.push(
        <Link
          key={key}
          to={to}
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          {label}
        </Link>,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {renderText(token.slice(2, -2), key)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {renderText(token.slice(1, -1), key)}
        </em>,
      );
    } else {
      nodes.push(<Fragment key={key}>{token}</Fragment>);
    }

    lastIndex = idx + token.length;
  }

  if (lastIndex < input.length) {
    nodes.push(<Fragment key={`${keyPrefix}-end`}>{input.slice(lastIndex)}</Fragment>);
  }

  return nodes;
}

export function RichText({ text }: { text: string }) {
  return <>{renderText(text, 'rt')}</>;
}
