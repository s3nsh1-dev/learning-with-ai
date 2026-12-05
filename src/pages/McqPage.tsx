import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import KeyboardArrowUpOutlinedIcon from '@mui/icons-material/KeyboardArrowUpOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import {
  Alert,
  Box,
  Button,
  Divider,
  Fab,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { type FormEvent, useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { McqQuestionCard } from '../components/McqQuestionCard';
import { ScoreBanner } from '../components/ScoreBanner';
import { MCQ_GLOSSARY, MCQ_QUESTIONS, MCQ_STAGES, MCQ_STORAGE_KEY } from '../data/questions';
import { useQuizState } from '../hooks/useQuizState';
import type { StageKey } from '../types';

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

  const [stageFilter, setStageFilter] = useState<'all' | StageKey>('all');

  useEffect(() => {
    document.title = 'Stages 2–4 MCQ Assessment';
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = submitQuiz();
    if (result.valid) {
      setStageFilter('all');
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (result.firstMissingId) {
      setStageFilter('all');
      window.setTimeout(() => {
        document.getElementById(`card-${result.firstMissingId}`)?.scrollIntoView({ block: 'center' });
      }, 0);
    }
  };

  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const visibleStages =
    stageFilter === 'all' ? MCQ_STAGES : MCQ_STAGES.filter((s) => s.key === stageFilter);

  return (
    <Layout glossaryTitle="Assessment Quick Glossary" glossary={MCQ_GLOSSARY}>
      <Stack spacing={3}>
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Stages 2–4 MCQ Assessment
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Check your understanding of gateway isolation, upstream healthchecks, timing logs, gzip compression, and Vite cache splitting.
          </Typography>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={1.5}>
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

            <Divider />

            <Tabs
              value={stageFilter}
              onChange={(_, val: 'all' | StageKey) => setStageFilter(val)}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="Filter questions by stage"
            >
              <Tab value="all" label={`All Stages (${totalQuestions})`} />
              {MCQ_STAGES.map((stage) => {
                const count = MCQ_QUESTIONS.filter((q) => q.stage === stage.key).length;
                return <Tab key={stage.key} value={stage.key} label={`${stage.key} (${count})`} />;
              })}
            </Tabs>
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
            {visibleStages.map((stage) => {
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

            <Paper elevation={1} sx={{ p: 2 }}>
              <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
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
            </Paper>
          </Stack>
        </Box>
      </Stack>

      <Tooltip title="Scroll to top" disableFocusListener>
        <Fab
          size="small"
          color="primary"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
        >
          <KeyboardArrowUpOutlinedIcon />
        </Fab>
      </Tooltip>
    </Layout>
  );
}
