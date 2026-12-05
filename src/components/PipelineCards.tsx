import { Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import type { PipelineBlock, SemanticTone } from '../types';
import { RichText } from './RichText';

function toneColor(tone?: SemanticTone) {
  switch (tone) {
    case 'edge':
      return 'primary';
    case 'proxy':
      return 'info';
    case 'static':
      return 'secondary';
    case 'api':
      return 'success';
    case 'warn':
      return 'warning';
    default:
      return 'default';
  }
}

export function PipelineCards({ block }: { block: PipelineBlock }) {
  const mdCols = block.nodes.length >= 4 ? 3 : block.nodes.length === 3 ? 4 : 6;

  return (
    <Grid container spacing={2}>
      {block.nodes.map((node, idx) => (
        <Grid key={idx} size={{ xs: 12, sm: 6, md: mdCols }}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
                <Chip size="small" color={toneColor(node.tone)} label={node.eyebrow} />
                <Typography variant="subtitle1" component="div">
                  <RichText text={node.title} />
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <RichText text={node.description} />
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
