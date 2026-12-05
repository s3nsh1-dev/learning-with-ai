import { Box, Link } from '@mui/material';
import { Fragment, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { MONO_FONT_FAMILY } from '../theme';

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
        <Box
          key={key}
          component="code"
          sx={(theme) => {
            const tv = theme.vars ?? theme;
            return {
              fontFamily: MONO_FONT_FAMILY,
              fontSize: '0.86em',
              px: 0.75,
              py: 0.15,
              borderRadius: 1,
              bgcolor: tv.palette.semantic.surfaceSubtle,
              color: tv.palette.text.primary,
              border: `1px solid ${tv.palette.divider}`,
              overflowWrap: 'anywhere',
            };
          }}
        >
          {token.slice(1, -1)}
        </Box>,
      );
    } else if (token.startsWith('[') && token.includes('](/')) {
      const splitIdx = token.indexOf('](');
      const label = token.slice(1, splitIdx);
      const to = token.slice(splitIdx + 2, -1);
      nodes.push(
        <Link key={key} component={RouterLink} to={to} underline="hover" sx={{ fontWeight: 600 }}>
          {label}
        </Link>,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <Box key={key} component="strong" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {renderText(token.slice(2, -2), key)}
        </Box>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <Box key={key} component="em" sx={{ fontStyle: 'italic' }}>
          {renderText(token.slice(1, -1), key)}
        </Box>,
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
