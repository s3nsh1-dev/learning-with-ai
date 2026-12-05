import { Alert, AlertTitle, Typography } from '@mui/material';
import type { CalloutBlock } from '../types';
import { RichText } from './RichText';

export function Callout({ block }: { block: CalloutBlock }) {
  return (
    <Alert severity={block.severity} variant="outlined" sx={{ borderRadius: 2, '& .MuiAlert-message': { width: '100%' } }}>
      <AlertTitle sx={{ fontWeight: 700 }}>{block.title}</AlertTitle>
      <Typography variant="body2" sx={{ color: 'text.primary' }}>
        <RichText text={block.body} />
      </Typography>
    </Alert>
  );
}
