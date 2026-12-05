import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import {
  Alert,
  AlertTitle,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { QuizEvaluation } from '../types';

export function ScoreBanner({ evaluation }: { evaluation: QuizEvaluation }) {
  return (
    <Card id="score-banner" variant="outlined">
      <CardContent>
        <Stack spacing={2}>
          <Alert
            severity={evaluation.passed ? 'success' : 'warning'}
            action={
              <Button
                component={RouterLink}
                to="/"
                size="small"
                color="inherit"
                startIcon={<ArrowBackOutlinedIcon />}
              >
                Review Lesson
              </Button>
            }
          >
            <AlertTitle>
              Score: {evaluation.totalCorrect}/{evaluation.totalQuestions} ({evaluation.percentage}%)
            </AlertTitle>
            {evaluation.passed
              ? 'Strong mastery of gateway isolation, upstream logging, gzip compression, and asset caching.'
              : 'Review the missed questions below and revisit matching topics before advancing.'}
          </Alert>

          <Grid container spacing={2}>
            {evaluation.stageScores.map((s) => {
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <Grid key={s.key} size={{ xs: 12, sm: 4 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Stack spacing={1}>
                        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2">{s.key}</Typography>
                          <Typography variant="body2">
                            {s.correct}/{s.total}
                          </Typography>
                        </Stack>
                        <LinearProgress variant="determinate" value={pct} color={pct >= 80 ? 'success' : 'warning'} />
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {evaluation.weakTopics.length > 0 && (
            <Stack spacing={1}>
              <Typography variant="subtitle2">Topics to review:</Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                {evaluation.weakTopics.map((topic) => (
                  <Chip key={topic} size="small" label={topic} color="warning" variant="outlined" />
                ))}
              </Stack>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
