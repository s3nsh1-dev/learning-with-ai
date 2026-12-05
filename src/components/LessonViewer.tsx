import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import FormatQuoteOutlinedIcon from '@mui/icons-material/FormatQuoteOutlined';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import {
  Box,
  Button,
  Card,
  CardContent,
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
import { useEffect, useState } from 'react';
import { useLessonState } from '../hooks/useLessonState';
import { MONO_FONT_FAMILY } from '../theme';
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
        <Box sx={{ p: 2 }}>
          <Stack spacing={1.25} sx={{ mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {config.sidebarTitle}
            </Typography>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', letterSpacing: '0.04em' }}>
                {config.sidebarProgressLabel}
              </Typography>
              <Typography variant="caption" sx={{ fontFamily: MONO_FONT_FAMILY, fontWeight: 700, color: 'primary.main' }}>
                {completedCount}/{totalTopics}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progressPct}
              aria-label={`${completedCount} of ${totalTopics} completed`}
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Stack>

          <Divider sx={{ mb: 1.5 }} />

          <List component="nav" aria-label={config.navAriaLabel} dense disablePadding>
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
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.5,
                    alignItems: 'flex-start',
                    py: 1,
                    px: 1.25,
                    '&.Mui-selected': {
                      bgcolor: 'semantic.edge.soft',
                      color: 'semantic.edge.text',
                      '&:hover': { bgcolor: 'semantic.edge.soft' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 28, mt: 0.25 }}>
                    {isDone ? (
                      <CheckCircleOutlinedIcon fontSize="small" color="success" />
                    ) : (
                      <RadioButtonUncheckedOutlinedIcon fontSize="small" sx={{ color: 'text.secondary', opacity: 0.6 }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={<RichText text={topic.navTitle} />}
                    secondary={topic.stage}
                    slotProps={{
                      primary: {
                        variant: 'body2',
                        sx: { fontWeight: isActive ? 700 : 500, lineHeight: 1.35 },
                      },
                      secondary: {
                        variant: 'caption',
                        sx: { display: topic.stage ? 'block' : 'none', mt: 0.25 },
                      },
                    }}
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
          <Typography variant="h1" component="h1" sx={{ mb: 1 }}>
            <RichText text={config.heroTitle} />
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820 }}>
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
            <Stack spacing={2.5}>
              <Stack spacing={1}>
                <Typography
                  variant="overline"
                  sx={{ fontWeight: 700, color: 'primary.main', letterSpacing: '0.06em', lineHeight: 1.4 }}
                >
                  {activeTopic.stage ? `${activeTopic.stage} · ${activeTopic.eyebrow}` : activeTopic.eyebrow}
                </Typography>

                <Typography id={`topic-heading-${activeTopic.id}`} variant="h2" component="h2">
                  <RichText text={activeTopic.heading} />
                </Typography>

                {activeTopic.goal && (
                  <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    <Box component="strong" sx={{ color: 'text.primary', mr: 0.75 }}>
                      Goal:
                    </Box>
                    <RichText text={activeTopic.goal} />
                  </Typography>
                )}
              </Stack>

              {activeTopic.questionQuote && (
                <Card
                  sx={(theme) => ({
                    borderRadius: 2,
                    borderColor: (theme.vars ?? theme).palette.semantic.proxy.border,
                    bgcolor: (theme.vars ?? theme).palette.semantic.proxy.soft,
                  })}
                >
                  <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
                      <FormatQuoteOutlinedIcon
                        aria-hidden="true"
                        sx={(theme) => ({ color: (theme.vars ?? theme).palette.semantic.proxy.text, mt: 0.25 })}
                      />
                      <Stack spacing={0.5}>
                        <Typography
                          variant="caption"
                          sx={(theme) => ({
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                            color: (theme.vars ?? theme).palette.semantic.proxy.text,
                          })}
                        >
                          {activeTopic.questionQuote.label}
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.primary', fontStyle: 'italic' }}>
                          <RichText text={activeTopic.questionQuote.text} />
                        </Typography>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              )}

              {activeTopic.shortAnswer && (
                <Card
                  sx={(theme) => ({
                    borderRadius: 2,
                    borderColor: (theme.vars ?? theme).palette.semantic.api.border,
                    bgcolor: (theme.vars ?? theme).palette.semantic.api.soft,
                  })}
                >
                  <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
                    <Typography
                      variant="caption"
                      sx={(theme) => ({
                        display: 'block',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: (theme.vars ?? theme).palette.semantic.api.text,
                        mb: 0.5,
                      })}
                    >
                      Short Answer
                    </Typography>
                    <Typography variant="body1" sx={{ color: 'text.primary' }}>
                      <RichText text={activeTopic.shortAnswer} />
                    </Typography>
                  </CardContent>
                </Card>
              )}

              <Stack component="ol" spacing={2.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {activeTopic.steps.map((step) => (
                  <StepCard key={step.stepNumber} step={step} />
                ))}
              </Stack>
            </Stack>
          </Box>
        )}

        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              rowGap: 1.5,
            }}
          >
            <Button
              id="prev-btn"
              variant="outlined"
              disabled={isFirst}
              onClick={goPrevious}
              startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
            >
              Previous
            </Button>

            <Button
              id="complete-btn"
              variant={isCurrentCompleted ? 'contained' : 'outlined'}
              color={isCurrentCompleted ? 'success' : 'primary'}
              aria-pressed={isCurrentCompleted}
              onClick={toggleComplete}
              startIcon={isCurrentCompleted ? <CheckOutlinedIcon fontSize="small" /> : undefined}
            >
              {isCurrentCompleted ? config.completeLabelDone : config.completeLabelPending}
            </Button>

            <Button
              id="next-btn"
              variant="contained"
              disabled={isLast}
              onClick={goNext}
              endIcon={<ArrowForwardOutlinedIcon fontSize="small" />}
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
        {announcement}
      </Box>
    </Layout>
  );
}
