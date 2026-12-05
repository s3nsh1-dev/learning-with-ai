import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import {
  Alert,
  Avatar,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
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
        <Stack spacing={1}>
          {block.heading && (
            <Typography variant="subtitle1" component="h4">
              <RichText text={block.heading} />
            </Typography>
          )}
          {block.paragraphs?.map((p, idx) => (
            <Typography key={idx} variant="body1">
              <RichText text={p} />
            </Typography>
          ))}
          {block.items && block.items.length > 0 && (
            <List dense disablePadding component={block.listType === 'ol' ? 'ol' : 'ul'}>
              {block.items.map((item, idx) => (
                <ListItem key={idx} disableGutters alignItems="flex-start">
                  <ListItemIcon>
                    {block.listType === 'ol' ? (
                      <Chip size="small" color="primary" variant="outlined" label={idx + 1} />
                    ) : (
                      <ChevronRightOutlinedIcon fontSize="small" color="primary" aria-hidden="true" />
                    )}
                  </ListItemIcon>
                  <ListItemText primary={<RichText text={item} />} />
                </ListItem>
              ))}
            </List>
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
    <Card component="li" elevation={1} sx={{ listStyle: 'none' }}>
      <CardHeader
        avatar={<Avatar aria-hidden="true">{step.stepNumber}</Avatar>}
        title={<RichText text={step.title} />}
        action={
          step.target ? (
            <Chip
              size="small"
              variant="outlined"
              icon={<DescriptionOutlinedIcon />}
              label={step.target}
            />
          ) : undefined
        }
        slotProps={{
          title: { variant: 'h6', component: 'h3' },
        }}
      />
      <Divider />
      <CardContent>
        <Stack spacing={2}>
          {step.why && (
            <Alert severity="info">
              <strong>Why: </strong>
              <RichText text={step.why} />
            </Alert>
          )}
          {step.blocks.map((block, idx) => (
            <BlockRenderer key={idx} block={block} />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
