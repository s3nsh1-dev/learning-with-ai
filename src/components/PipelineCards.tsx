import { Card, CardContent, Grid, Typography } from '@mui/material';
import { MONO_FONT_FAMILY } from '../theme';
import type { PipelineBlock } from '../types';
import { RichText } from './RichText';

export function PipelineCards({ block }: { block: PipelineBlock }) {
  const mdCols = block.nodes.length >= 4 ? 3 : block.nodes.length === 3 ? 4 : 6;

  return (
    <Grid container spacing={1.5}>
      {block.nodes.map((node, idx) => {
        const tone = node.tone ?? 'neutral';
        return (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: mdCols }}>
            <Card
              sx={(theme) => {
                const pal = (theme.vars ?? theme).palette.semantic[tone];
                return { height: '100%', borderColor: pal.border, borderTopWidth: 3, bgcolor: 'background.paper' };
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography
                  variant="caption"
                  sx={(theme) => ({
                    display: 'block',
                    fontFamily: MONO_FONT_FAMILY,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: (theme.vars ?? theme).palette.semantic[tone].text,
                    mb: 0.5,
                  })}
                >
                  {node.eyebrow}
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.75 }}>
                  <RichText text={node.title} />
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  <RichText text={node.description} />
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}
