import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import {
  Alert,
  Box,
  Button,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { type FormEvent, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { McqQuestionCard } from '../components/McqQuestionCard';
import { ScoreBanner } from '../components/ScoreBanner';
import { MCQ_GLOSSARY, MCQ_QUESTIONS, MCQ_STAGES, MCQ_STORAGE_KEY } from '../data/questions';
import { useQuizState } from '../hooks/useQuizState';
import { MONO_FONT_FAMILY } from '../theme';

export function McqPage() {
  const {
    answers,
    answeredCount,
    totalQuestions,
    missingIds,
    showWarning,
    evaluation,
    selectOption,
    submitQuiz,
    resetQuiz,
  } = useQuizState(MCQ_STORAGE_KEY, MCQ_QUESTIONS, MCQ_STAGES);

  useEffect(() => {
    document.title = 'Stages 2–4 MCQ Assessment';
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = submitQuiz();
    if (result.valid) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (result.firstMissingId) {
      document.getElementById(`card-${result.firstMissingId}`)?.scrollIntoView({ block: 'center' });
    }
  };

  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <Layout glossaryTitle="Assessment Quick Glossary" glossary={MCQ_GLOSSARY}>
      <Stack spacing={3}>
        <Box component="header">
          <Typography variant="h1" component="h1" sx={{ mb: 1 }}>
            Stages 2–4 MCQ Assessment
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 780 }}>
            Check your understanding of gateway isolation, upstream healthchecks, timing logs, gzip compression, and Vite cache splitting.
          </Typography>
        </Box>

        <Paper variant="outlined" sx={{ p: 2.25, borderRadius: 2 }}>
          <Stack spacing={1.25}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Questions answered
              </Typography>
              <Typography variant="subtitle2" sx={{ fontFamily: MONO_FONT_FAMILY, color: 'primary.main' }}>
                {answeredCount} / {totalQuestions}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              aria-label={`${answeredCount} of ${totalQuestions} questions answered`}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Stack>
        </Paper>

        {showWarning && (
          <Alert id="warning-msg" severity="error" variant="outlined" sx={{ borderRadius: 2 }}>
            Please answer all {totalQuestions} questions before grading ({missingIds.size} remaining).
          </Alert>
        )}

        {evaluation && <ScoreBanner evaluation={evaluation} />}

        <Box component="form" aria-labelledby="quiz-form-title" onSubmit={handleSubmit}>
          <Box
            id="quiz-form-title"
            component="h2"
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: 1,
              height: 1,
              overflow: 'hidden',
              clipPath: 'inset(50%)',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            Assessment Questions
          </Box>

          <Stack spacing={4}>
            {MCQ_STAGES.map((stage) => {
              const stageQuestions = MCQ_QUESTIONS.filter((q) => q.stage === stage.key);
              return (
                <Box key={stage.key} component="section" aria-labelledby={`stage-heading-${stage.key}`}>
                  <Stack spacing={2}>
                    <Stack spacing={0.5}>
                      <Typography
                        variant="overline"
                        sx={(theme) => ({
                          fontWeight: 700,
                          color: (theme.vars ?? theme).palette.semantic[stage.tone].text,
                          letterSpacing: '0.06em',
                        })}
                      >
                        {stage.chipLabel}
                      </Typography>
                      <Typography id={`stage-heading-${stage.key}`} variant="h2" component="h2">
                        {stage.title}
                      </Typography>
                    </Stack>

                    <Grid container spacing={2}>
                      {stageQuestions.map((q) => {
                        const globalIndex = MCQ_QUESTIONS.findIndex((item) => item.id === q.id) + 1;
                        return (
                          <Grid key={q.id} size={{ xs: 12, lg: 6 }}>
                            <McqQuestionCard
                              question={q}
                              indexNumber={globalIndex}
                              selectedOption={answers[q.id]}
                              isMissing={missingIds.has(q.id)}
                              isGraded={evaluation !== null}
                              onSelect={(optIdx) => selectOption(q.id, optIdx)}
                            />
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Stack>
                </Box>
              );
            })}

            <Divider />

            <Stack
              direction="row"
              spacing={1.5}
              sx={{ justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}
            >
              <Button
                id="reset-btn"
                type="button"
                variant="outlined"
                color="inherit"
                onClick={resetQuiz}
                startIcon={<RestartAltOutlinedIcon fontSize="small" />}
              >
                Clear Answers
              </Button>
              <Button
                id="submit-btn"
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<CheckCircleOutlinedIcon fontSize="small" />}
              >
                Grade Answers
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Layout>
  );
}
