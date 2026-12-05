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
import { visuallyHidden } from '@mui/utils';
import { type FormEvent, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { McqQuestionCard } from '../components/McqQuestionCard';
import { ScoreBanner } from '../components/ScoreBanner';
import { MCQ_GLOSSARY, MCQ_QUESTIONS, MCQ_STAGES, MCQ_STORAGE_KEY } from '../data/questions';
import { useQuizState } from '../hooks/useQuizState';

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
          <Typography variant="h4" component="h1" gutterBottom>
            Stages 2–4 MCQ Assessment
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Check your understanding of gateway isolation, upstream healthchecks, timing logs, gzip compression, and Vite cache splitting.
          </Typography>
        </Box>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={1}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2">Questions answered</Typography>
              <Typography variant="subtitle2" color="primary">
                {answeredCount} / {totalQuestions}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              aria-label={`${answeredCount} of ${totalQuestions} questions answered`}
            />
          </Stack>
        </Paper>

        {showWarning && (
          <Alert id="warning-msg" severity="error">
            Please answer all {totalQuestions} questions before grading ({missingIds.size} remaining).
          </Alert>
        )}

        {evaluation && <ScoreBanner evaluation={evaluation} />}

        <Box component="form" aria-labelledby="quiz-form-title" onSubmit={handleSubmit}>
          <Box
            id="quiz-form-title"
            component="h2"
            sx={{ ...visuallyHidden, position: 'fixed', top: 0, left: 0 }}
          >
            Assessment Questions
          </Box>

          <Stack spacing={4}>
            {MCQ_STAGES.map((stage) => {
              const stageQuestions = MCQ_QUESTIONS.filter((q) => q.stage === stage.key);
              return (
                <Box key={stage.key} component="section" aria-labelledby={`stage-heading-${stage.key}`}>
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="overline" component="div" color="primary">
                        {stage.chipLabel}
                      </Typography>
                      <Typography id={`stage-heading-${stage.key}`} variant="h5" component="h2">
                        {stage.title}
                      </Typography>
                    </Box>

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

            <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
              <Button
                id="reset-btn"
                type="button"
                variant="outlined"
                color="inherit"
                onClick={resetQuiz}
                startIcon={<RestartAltOutlinedIcon />}
              >
                Clear Answers
              </Button>
              <Button
                id="submit-btn"
                type="submit"
                variant="contained"
                startIcon={<CheckCircleOutlinedIcon />}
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
