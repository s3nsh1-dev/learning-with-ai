import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { Button, Card, CardContent, Chip, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { QuizEvaluation } from '../types';

export function ScoreBanner({ evaluation }: { evaluation: QuizEvaluation }) {
  return (
    <Card
      id="score-banner"
      sx={(theme) => {
        const tone = evaluation.passed ? 'api' : 'warn';
        const pal = (theme.vars ?? theme).palette.semantic[tone];
        return {
          borderRadius: 2,
          borderWidth: 2,
          borderColor: pal.border,
          bgcolor: pal.soft,
        };
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: { xs: 2.5, sm: 3 } } }}>
        <Stack spacing={2.25}>
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              {evaluation.passed ? (
                <CheckCircleOutlinedIcon color="success" fontSize="large" />
              ) : (
                <WarningAmberOutlinedIcon color="warning" fontSize="large" />
              )}
              <Stack>
                <Typography variant="h2" component="h2">
                  Score: {evaluation.totalCorrect}/{evaluation.totalQuestions} ({evaluation.percentage}%)
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {evaluation.passed
                    ? 'Strong mastery of gateway isolation, upstream logging, gzip compression, and asset caching.'
                    : 'Review the missed questions below and revisit matching topics in the curriculum before advancing.'}
                </Typography>
              </Stack>
            </Stack>

            <Button
              component={RouterLink}
              to="/"
              variant="outlined"
              startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
            >
              Review Lesson Topics
            </Button>
          </Stack>

          <Grid container spacing={1.5}>
            {evaluation.stageScores.map((s) => {
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <Grid key={s.key} size={{ xs: 12, sm: 4 }}>
                  <Card variant="outlined" sx={{ bgcolor: 'background.paper', borderRadius: 1.5 }}>
                    <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                      <Stack spacing={0.75}>
                        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {s.key}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.correct}/{s.total}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          color={pct >= 80 ? 'success' : 'warning'}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {evaluation.weakTopics.length > 0 && (
            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Topics to review:
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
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
