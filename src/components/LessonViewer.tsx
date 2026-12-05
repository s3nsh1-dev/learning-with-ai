import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import NavigateNextOutlinedIcon from '@mui/icons-material/NavigateNextOutlined';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useEffect, useMemo, useState } from 'react';
import { useLessonState } from '../hooks/useLessonState';
import type { LessonConfig, TopicItem } from '../types';
import { Layout } from './Layout';
import { RichText } from './RichText';
import { StepCard } from './StepCard';

interface TopicGroup {
  stage: string;
  topics: TopicItem[];
}

export function LessonViewer({ config }: { config: LessonConfig }) {
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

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

  const topicGroups = useMemo<TopicGroup[]>(() => {
    const groups: TopicGroup[] = [];
    for (const topic of config.topics) {
      const stageName = topic.stage ?? '';
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.stage === stageName) {
        lastGroup.topics.push(topic);
      } else {
        groups.push({ stage: stageName, topics: [topic] });
      }
    }
    return groups;
  }, [config.topics]);

  const totalTopics = config.topics.length;
  const activeIndex = Math.max(0, config.topics.findIndex((t) => t.id === currentId));
  const progressPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  const handleToggleComplete = () => {
    const nextStateLabel = isCurrentCompleted
      ? `Unmarked topic "${activeTopic?.navTitle ?? ''}"`
      : `Completed topic "${activeTopic?.navTitle ?? ''}"`;
    toggleComplete();
    setToastMsg(nextStateLabel);
  };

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
              <Chip size="small" label={`${completedCount}/${totalTopics}`} color="primary" variant="outlined" />
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              aria-label={`${completedCount} of ${totalTopics} completed`}
            />
          </Box>

          <Divider />

          <Box component="nav" aria-label={config.navAriaLabel}>
            {topicGroups.map((group, gIdx) => (
              <List
                key={group.stage || gIdx}
                dense
                subheader={
                  group.stage ? (
                    <ListSubheader component="div">{group.stage}</ListSubheader>
                  ) : undefined
                }
              >
                {group.topics.map((topic) => {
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
                          <RadioButtonUncheckedOutlinedIcon fontSize="small" color="action" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary={<RichText text={topic.navTitle} />} />
                    </ListItemButton>
                  );
                })}
              </List>
            ))}
          </Box>
        </Box>
      )}
    >
      <Stack spacing={3}>
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="h4" component="h1" gutterBottom>
            <RichText text={config.heroTitle} />
          </Typography>
          <Typography variant="body1" color="text.secondary">
            <RichText text={config.heroLead} />
          </Typography>
        </Paper>

        {activeTopic && (
          <Box
            component="section"
            className="topic-section"
            data-id={activeTopic.id}
            aria-labelledby={`topic-heading-${activeTopic.id}`}
          >
            <Stack spacing={3}>
              <Stack spacing={1}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}
                >
                  <Breadcrumbs
                    aria-label="Topic breadcrumb"
                    separator={<NavigateNextOutlinedIcon fontSize="small" />}
                  >
                    {activeTopic.stage && (
                      <Typography variant="body2" color="text.secondary">
                        {activeTopic.stage}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {activeTopic.eyebrow}
                    </Typography>
                    <Typography variant="body2" color="text.primary">
                      {activeIndex + 1} / {totalTopics}
                    </Typography>
                  </Breadcrumbs>

                  <Chip
                    size="small"
                    color={isCurrentCompleted ? 'success' : 'default'}
                    variant={isCurrentCompleted ? 'filled' : 'outlined'}
                    icon={isCurrentCompleted ? <CheckCircleOutlinedIcon /> : <RadioButtonUncheckedOutlinedIcon />}
                    label={isCurrentCompleted ? 'Completed' : 'In Progress'}
                  />
                </Stack>

                <Typography id={`topic-heading-${activeTopic.id}`} variant="h5" component="h2">
                  <RichText text={activeTopic.heading} />
                </Typography>

                {activeTopic.goal && (
                  <Typography variant="body1" color="text.secondary">
                    <strong>Goal: </strong>
                    <RichText text={activeTopic.goal} />
                  </Typography>
                )}
              </Stack>

              {activeTopic.questionQuote && (
                <Card variant="outlined">
                  <CardHeader
                    avatar={
                      <Avatar aria-hidden="true">
                        <QuestionAnswerOutlinedIcon fontSize="small" />
                      </Avatar>
                    }
                    title={activeTopic.questionQuote.label}
                  />
                  <Divider />
                  <CardContent>
                    <Typography variant="body1" component="blockquote" sx={{ m: 0, fontStyle: 'italic' }}>
                      <RichText text={activeTopic.questionQuote.text} />
                    </Typography>
                  </CardContent>
                </Card>
              )}

              {activeTopic.shortAnswer && (
                <Alert severity="success" variant="outlined">
                  <AlertTitle>Short Answer</AlertTitle>
                  <RichText text={activeTopic.shortAnswer} />
                </Alert>
              )}

              <Stack component="ol" spacing={2.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {activeTopic.steps.map((step) => (
                  <StepCard key={step.stepNumber} step={step} />
                ))}
              </Stack>
            </Stack>
          </Box>
        )}

        <Paper elevation={1} sx={{ p: 2 }}>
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
              onClick={handleToggleComplete}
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

      <Snackbar
        open={toastMsg !== null}
        autoHideDuration={2200}
        onClose={() => setToastMsg(null)}
        message={toastMsg ?? ''}
      />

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
