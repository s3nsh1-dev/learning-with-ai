import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import TerminalOutlinedIcon from '@mui/icons-material/TerminalOutlined';
import { Box, Button, Card, CardContent, CardHeader, Chip, Divider, Snackbar } from '@mui/material';
import { useEffect, useId, useState } from 'react';
import type { CodeBlockData } from '../types';

export function CodeBlock({ block }: { block: CodeBlockData }) {
  const generatedId = useId();
  const labelId = block.id ?? generatedId;
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 1600);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopyStatus('copied');
      setSnackbarOpen(true);
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <>
      <Card variant="outlined">
        <CardHeader
          avatar={<TerminalOutlinedIcon color="action" aria-hidden="true" />}
          title={<span id={labelId}>{block.filename}</span>}
          subheader={<Chip size="small" label={block.language} variant="outlined" />}
          action={
            <Button
              size="small"
              variant="outlined"
              color={copyStatus === 'copied' ? 'success' : 'inherit'}
              onClick={handleCopy}
              startIcon={copyStatus === 'copied' ? <CheckOutlinedIcon /> : <ContentCopyOutlinedIcon />}
              aria-label={`Copy ${block.filename}`}
            >
              {copyStatus === 'copied' ? 'Copied' : copyStatus === 'failed' ? 'Failed' : 'Copy'}
            </Button>
          }
        />
        <Divider />
        <CardContent>
          <Box
            component="pre"
            role="region"
            aria-labelledby={labelId}
            tabIndex={0}
            sx={{ m: 0, overflowX: 'auto', fontFamily: '"JetBrains Mono", ui-monospace, monospace' }}
          >
            <code>{block.code}</code>
          </Box>
        </CardContent>
      </Card>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
        message={`Copied ${block.filename} to clipboard`}
      />
    </>
  );
}
