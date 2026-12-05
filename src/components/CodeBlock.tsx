import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import TerminalOutlinedIcon from '@mui/icons-material/TerminalOutlined';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useId, useMemo, useState } from 'react';
import { MONO_FONT_FAMILY } from '../theme';
import type { CodeBlockData, CodeLanguage } from '../types';

type TokenKind = 'plain' | 'kw' | 'val' | 'var' | 'cmt';
interface CodeToken {
  kind: TokenKind;
  text: string;
}

const KEYWORDS: Record<Exclude<CodeLanguage, 'yaml'>, Set<string>> = {
  nginx: new Set([
    'events', 'http', 'upstream', 'server', 'location', 'worker_connections',
    'worker_processes', 'include', 'default_type', 'sendfile', 'listen', 'server_name',
    'proxy_pass', 'proxy_http_version', 'proxy_set_header', 'proxy_connect_timeout',
    'proxy_read_timeout', 'proxy_send_timeout', 'proxy_buffering', 'proxy_buffers',
    'proxy_buffer_size', 'proxy_intercept_errors', 'error_page', 'root', 'index',
    'try_files', 'internal', 'log_format', 'access_log', 'gzip', 'gzip_proxied',
    'gzip_comp_level', 'gzip_min_length', 'gzip_vary', 'gzip_types', 'add_header',
    'ssl_certificate', 'ssl_certificate_key', 'ssl_protocols', 'resolver', 'set',
  ]),
  dockerfile: new Set(['FROM', 'COPY', 'EXPOSE', 'CMD', 'RUN', 'WORKDIR', 'ENV']),
  typescript: new Set(['const', 'let', 'import', 'from', 'return', 'set', 'use', 'app']),
  bash: new Set(['docker', 'compose', 'curl', 'pnpm', 'grep', 'head', 'config', 'up', 'exec']),
};

function tokenizeWords(segment: string, keywords: Set<string>): CodeToken[] {
  const tokens: CodeToken[] = [];
  const regex = /(\$\{\{[^}]+\}\}|\$\{[^}]+\}|\$[a-zA-Z_][a-zA-Z0-9_]*|"[^"]*"|'[^']*'|[^\s"'$]+|\s+)/g;
  for (const match of segment.matchAll(regex)) {
    const part = match[0];
    if (/^\s+$/.test(part)) tokens.push({ kind: 'plain', text: part });
    else if (part.startsWith('$')) tokens.push({ kind: 'var', text: part });
    else if (part.startsWith('"') || part.startsWith("'")) tokens.push({ kind: 'val', text: part });
    else if (keywords.has(part) || keywords.has(part.replace(/[.;:()]+$/, ''))) tokens.push({ kind: 'kw', text: part });
    else if (/^(--from=|always|on|off|any|\d+[smk]?|ssl)$/i.test(part.replace(/;$/, ''))) tokens.push({ kind: 'val', text: part });
    else tokens.push({ kind: 'plain', text: part });
  }
  return tokens;
}

function tokenizeCode(code: string, language: CodeLanguage): CodeToken[][] {
  const commentPrefix = language === 'typescript' ? '//' : '#';
  return code.split('\n').map((line) => {
    const cIdx = line.indexOf(commentPrefix);
    const body = cIdx === -1 ? line : line.slice(0, cIdx);
    const comment = cIdx === -1 ? '' : line.slice(cIdx);

    let tokens: CodeToken[] = [];
    if (body) {
      if (language === 'yaml') {
        const keyMatch = /^(\s*-?\s*)([a-zA-Z0-9_.-]+:)(.*)$/.exec(body);
        if (keyMatch) {
          const [, indent = '', key = '', rest = ''] = keyMatch;
          if (indent) tokens.push({ kind: 'plain', text: indent });
          tokens.push({ kind: 'kw', text: key });
          if (rest) tokens.push(...tokenizeWords(rest, new Set()));
        } else {
          tokens = tokenizeWords(body, new Set());
        }
      } else {
        tokens = tokenizeWords(body, KEYWORDS[language]);
      }
    }
    if (comment) tokens.push({ kind: 'cmt', text: comment });
    return tokens;
  });
}

export function CodeBlock({ block }: { block: CodeBlockData }) {
  const generatedId = useId();
  const labelId = block.id ?? generatedId;
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const lines = useMemo(() => tokenizeCode(block.code, block.language), [block.code, block.language]);

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 1600);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={(theme) => {
        const c = (theme.vars ?? theme).palette.semantic.code;
        return { overflow: 'hidden', borderRadius: 2, borderColor: c.border, bgcolor: c.background, color: c.ink };
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={(theme) => {
          const c = (theme.vars ?? theme).palette.semantic.code;
          return {
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1,
            bgcolor: c.headerBg,
            borderBottom: `1px solid ${c.border}`,
          };
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
          <TerminalOutlinedIcon aria-hidden="true" sx={{ fontSize: 16, color: '#94a3b8', flexShrink: 0 }} />
          <Typography
            id={labelId}
            variant="caption"
            sx={{
              fontFamily: MONO_FONT_FAMILY,
              fontWeight: 600,
              color: '#cbd5e1',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {block.filename}
          </Typography>
        </Stack>

        <Button
          size="small"
          variant="outlined"
          onClick={handleCopy}
          startIcon={
            copyStatus === 'copied' ? (
              <CheckOutlinedIcon sx={{ fontSize: 15 }} aria-hidden="true" />
            ) : (
              <ContentCopyOutlinedIcon sx={{ fontSize: 15 }} aria-hidden="true" />
            )
          }
          sx={{
            minHeight: 28,
            px: 1.25,
            py: 0.25,
            fontSize: '0.75rem',
            color: copyStatus === 'copied' ? '#6ee7b7' : '#e2e8f0',
            borderColor: copyStatus === 'copied' ? '#059669' : '#475569',
            flexShrink: 0,
            '&:hover': { borderColor: '#94a3b8', bgcolor: 'rgba(255,255,255,0.06)' },
          }}
        >
          {copyStatus === 'copied' ? 'Copied!' : copyStatus === 'failed' ? 'Failed' : 'Copy'}
        </Button>
      </Stack>

      <Box
        component="pre"
        role="region"
        aria-labelledby={labelId}
        tabIndex={0}
        sx={{ m: 0, p: 2, overflowX: 'auto', fontFamily: MONO_FONT_FAMILY, fontSize: '0.84rem', lineHeight: 1.65 }}
      >
        <Box
          component="code"
          sx={(theme) => {
            const c = (theme.vars ?? theme).palette.semantic.code;
            return {
              fontFamily: 'inherit',
              display: 'block',
              '& [data-tok="kw"]': { color: c.keyword, fontWeight: 600 },
              '& [data-tok="val"]': { color: c.value },
              '& [data-tok="var"]': { color: c.variable },
              '& [data-tok="cmt"]': { color: c.comment, fontStyle: 'italic' },
              '& [data-tok="plain"]': { color: c.ink },
            };
          }}
        >
          {lines.map((line, lineIdx) => (
            <Box key={lineIdx} component="span" sx={{ display: 'block', minHeight: '1.3em' }}>
              {line.length === 0
                ? ' '
                : line.map((t, i) => (
                    <span key={i} data-tok={t.kind}>
                      {t.text}
                    </span>
                  ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
}
