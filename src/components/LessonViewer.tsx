import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Divider,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useEffect, useState } from 'react';
import { useLessonState } from '../hooks/useLessonState';
import type { LessonConfig } from '../types';
import { Layout } from './Layout';
import { RichText } from './RichText';
import { StepCard } from './StepCard';

export function LessonViewer({ config }: { config: LessonConfig }) {
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const {
    currentId,
    doneIds,
    activeTopic,
    completedCount,
    isFirst,
    isLast,
    isCurrentCompleted,
    sidebarCollapsed,
    setSidebarCollapsed,
    announcement,
    selectTopic,
    goPrevious,
    goNext,
    toggleComplete,
  } = useLessonState(config.storageKey, config.sidebarStorageKey, config.topics, glossaryOpen);

  useEffect(() => {
    document.title = config.documentTitle;
  }, [config.documentTitle]);

  const totalTopics = config.topics.length;
  const progressPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  return (
    <Layout
      glossaryTitle={config.glossaryTitle}
      glossary={config.glossary}
      onGlossaryOpenChange={setGlossaryOpen}
      hasSidebar
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
      sidebarToggleText={config.sidebarToggleText}
      renderSidebar={(closeMobile) => (
        <Box>
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              {config.sidebarTitle}
            </Typography>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {config.sidebarProgressLabel}
              </Typography>
              <Typography variant="caption" color="primary">
                {completedCount}/{totalTopics}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              aria-label={`${completedCount} of ${totalTopics} completed`}
            />
          </Box>

          <Divider />

          <List component="nav" aria-label={config.navAriaLabel} dense>
            {config.topics.map((topic) => {
              const isActive = topic.id === currentId;
              const isDone = doneIds.includes(topic.id);

              return (
                <ListItemButton
                  key={topic.id}
                  selected={isActive}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => {
                    selectTopic(topic.id);
                    closeMobile();
                  }}
                >
                  <ListItemIcon>
                    {isDone ? (
                      <CheckCircleOutlinedIcon fontSize="small" color="success" />
                    ) : (
                      <RadioButtonUncheckedOutlinedIcon fontSize="small" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={<RichText text={topic.navTitle} />}
                    secondary={topic.stage}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      )}
    >
      <Stack spacing={3}>
        <Box component="header">
          <Typography variant="h4" component="h1" gutterBottom>
            <RichText text={config.heroTitle} />
          </Typography>
          <Typography variant="body1" color="text.secondary">
            <RichText text={config.heroLead} />
          </Typography>
        </Box>

        <Divider />

        {activeTopic && (
          <Box
            component="section"
            className="topic-section"
            data-id={activeTopic.id}
            aria-labelledby={`topic-heading-${activeTopic.id}`}
          >
            <Stack spacing={3}>
              <Box>
                <Typography variant="overline" component="div" color="primary">
                  {activeTopic.stage ? `${activeTopic.stage} · ${activeTopic.eyebrow}` : activeTopic.eyebrow}
                </Typography>

                <Typography id={`topic-heading-${activeTopic.id}`} variant="h5" component="h2" gutterBottom>
                  <RichText text={activeTopic.heading} />
                </Typography>

                {activeTopic.goal && (
                  <Typography variant="body1" color="text.secondary">
                    <strong>Goal: </strong>
                    <RichText text={activeTopic.goal} />
                  </Typography>
                )}
              </Box>

              {activeTopic.questionQuote && (
                <Alert severity="info">
                  <AlertTitle>{activeTopic.questionQuote.label}</AlertTitle>
                  <RichText text={activeTopic.questionQuote.text} />
                </Alert>
              )}

              {activeTopic.shortAnswer && (
                <Alert severity="success">
                  <AlertTitle>Short Answer</AlertTitle>
                  <RichText text={activeTopic.shortAnswer} />
                </Alert>
              )}

              <Stack component="ol" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {activeTopic.steps.map((step) => (
                  <StepCard key={step.stepNumber} step={step} />
                ))}
              </Stack>
            </Stack>
          </Box>
        )}

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}
          >
            <Button
              id="prev-btn"
              variant="outlined"
              disabled={isFirst}
              onClick={goPrevious}
              startIcon={<ArrowBackOutlinedIcon />}
            >
              Previous
            </Button>

            <Button
              id="complete-btn"
              variant={isCurrentCompleted ? 'contained' : 'outlined'}
              color={isCurrentCompleted ? 'success' : 'primary'}
              aria-pressed={isCurrentCompleted}
              onClick={toggleComplete}
              startIcon={isCurrentCompleted ? <CheckOutlinedIcon /> : undefined}
            >
              {isCurrentCompleted ? config.completeLabelDone : config.completeLabelPending}
            </Button>

            <Button
              id="next-btn"
              variant="contained"
              disabled={isLast}
              onClick={goNext}
              endIcon={<ArrowForwardOutlinedIcon />}
            >
              {config.nextButtonLabel}
            </Button>
          </Stack>
        </Paper>
      </Stack>

      <Box
        id="status-announcer"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        sx={{ ...visuallyHidden, position: 'fixed', top: 0, left: 0 }}
      >
        {announcement}
      </Box>
    </Layout>
  );
}
