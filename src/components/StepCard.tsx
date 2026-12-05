import { Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import { MONO_FONT_FAMILY } from '../theme';
import type { LessonStep, StepContentBlock } from '../types';
import { Callout } from './Callout';
import { CodeBlock } from './CodeBlock';
import { DataTable } from './DataTable';
import { DiffCards } from './DiffCards';
import { PipelineCards } from './PipelineCards';
import { RichText } from './RichText';
import { DiagramView } from './diagrams/DiagramView';

function BlockRenderer({ block }: { block: StepContentBlock }) {
  switch (block.kind) {
    case 'diff':
      return <DiffCards block={block} />;
    case 'table':
      return <DataTable table={block} />;
    case 'pipeline':
      return <PipelineCards block={block} />;
    case 'code':
      return <CodeBlock block={block} />;
    case 'diagram':
      return <DiagramView diagramId={block.diagramId} />;
    case 'callout':
      return <Callout block={block} />;
    case 'prose':
      return (
        <Stack spacing={1.25}>
          {block.heading && (
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
              <RichText text={block.heading} />
            </Typography>
          )}
          {block.paragraphs?.map((p, idx) => (
            <Typography key={idx} variant="body1" sx={{ color: 'text.primary' }}>
              <RichText text={p} />
            </Typography>
          ))}
          {block.items && block.items.length > 0 && (
            <Box
              component={block.listType === 'ol' ? 'ol' : 'ul'}
              sx={{
                m: 0,
                pl: 2.75,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.75,
              }}
            >
              {block.items.map((item, idx) => (
                <Typography key={idx} component="li" variant="body1" sx={{ color: 'text.primary' }}>
                  <RichText text={item} />
                </Typography>
              ))}
            </Box>
          )}
        </Stack>
      );
    case 'grid':
      return (
        <Grid container spacing={2}>
          {block.items.map((item, idx) => (
            <Grid key={idx} size={{ xs: 12, md: 6 }}>
              <BlockRenderer block={item} />
            </Grid>
          ))}
        </Grid>
      );
  }
}

export function StepCard({ step }: { step: LessonStep }) {
  return (
    <Card component="li" sx={{ listStyle: 'none', borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 2.25, sm: 3 }, '&:last-child': { pb: { xs: 2.25, sm: 3 } } }}>
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={1.25}
            sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 1 }}
          >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip
                size="small"
                color="primary"
                label={`Step ${step.stepNumber}`}
                sx={{ fontFamily: MONO_FONT_FAMILY, fontSize: '0.75rem' }}
              />
              <Typography variant="h3" component="h3">
                <RichText text={step.title} />
              </Typography>
            </Stack>

            {step.target && (
              <Chip
                size="small"
                variant="outlined"
                label={step.target}
                sx={{ fontFamily: MONO_FONT_FAMILY, fontSize: '0.75rem', color: 'text.secondary' }}
              />
            )}
          </Stack>

          {step.why && (
            <Box
              sx={(theme) => ({
                pl: 1.75,
                py: 0.5,
                borderLeft: '3px solid',
                borderColor: (theme.vars ?? theme).palette.primary.main,
                bgcolor: (theme.vars ?? theme).palette.semantic.surfaceSubtle,
                borderRadius: '0 8px 8px 0',
                pr: 1.5,
              })}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                <Box component="strong" sx={{ color: 'text.primary', mr: 0.5 }}>
                  Why:
                </Box>
                <RichText text={step.why} />
              </Typography>
            </Box>
          )}

          <Stack spacing={2}>
            {step.blocks.map((block, idx) => (
              <BlockRenderer key={idx} block={block} />
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
