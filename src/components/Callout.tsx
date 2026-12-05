import { Alert, AlertTitle } from '@mui/material';
import type { CalloutBlock } from '../types';
import { RichText } from './RichText';

export function Callout({ block }: { block: CalloutBlock }) {
  return (
    <Alert severity={block.severity}>
      <AlertTitle>{block.title}</AlertTitle>
      <RichText text={block.body} />
    </Alert>
  );
}
