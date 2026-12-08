import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, HelpCircle } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Separator,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  toast,
} from '@/UI/UX';
import { useLessonState } from '@/hooks/useLessonState';
import type { LessonConfig, TopicItem } from '@/types';
import { Layout } from './Layout';
import { RichText } from './RichText';
import { StepCard } from './StepCard';

interface TopicGroup {
  stage: string;
  topics: TopicItem[];
}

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
    const nextDone = !isCurrentCompleted;
    toggleComplete();
    if (nextDone) {
      toast.success(`Marked "${activeTopic?.navTitle ?? 'topic'}" complete`);
    } else {
      toast(`Unmarked "${activeTopic?.navTitle ?? 'topic'}"`);
    }
  };

  return (
    <Layout
      glossaryTitle={config.glossaryTitle}
      glossary={config.glossary}
      onGlossaryOpenChange={setGlossaryOpen}
      hasSidebar
      sidebarCollapsed={sidebarCollapsed}
      onSetSidebarCollapsed={setSidebarCollapsed}
      sidebarToggleText={config.sidebarToggleText}
      renderSidebar={(closeMobile) => (
        <div className="lesson-sidebar-inner">
          <div className="lesson-sidebar-progress">
            <p className="lesson-sidebar-subtitle">{config.sidebarTitle}</p>
            <div className="lesson-sidebar-meta">
              <span className="lesson-sidebar-label">{config.sidebarProgressLabel}</span>
              <Badge variant="outline" className="lesson-sidebar-count">
                {completedCount}/{totalTopics}
              </Badge>
            </div>
            <Progress
              value={progressPct}
              aria-label={`${completedCount} of ${totalTopics} completed`}
            />
          </div>

          <Separator />

          <nav aria-label={config.navAriaLabel} className="lesson-sidebar-nav">
            {topicGroups.map((group, gIdx) => (
              <SidebarGroup key={group.stage || gIdx}>
                {group.stage && <SidebarGroupLabel>{group.stage}</SidebarGroupLabel>}
                <SidebarMenu>
                  {group.topics.map((topic) => {
                    const isActive = topic.id === currentId;
                    const isDone = doneIds.includes(topic.id);

                    return (
                      <SidebarMenuItem key={topic.id}>
                        <SidebarMenuButton
                          isActive={isActive}
                          aria-current={isActive ? 'true' : undefined}
                          onClick={() => {
                            selectTopic(topic.id);
                            closeMobile();
                          }}
                          className="lesson-sidebar-btn"
                        >
                          {isDone ? (
                            <CheckCircle2 className="lesson-sidebar-check-done" />
                          ) : (
                            <Circle className="lesson-sidebar-check-pending" />
                          )}
                          <span className="lesson-sidebar-item-label">
                            <RichText text={topic.navTitle} />
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </nav>
        </div>
      )}
    >
      <div className="lesson-stack">
        <Card>
          <CardHeader>
            <CardTitle className="lesson-hero-title">
              <h1>
                <RichText text={config.heroTitle} />
              </h1>
            </CardTitle>
            <CardDescription className="lesson-hero-lead">
              <RichText text={config.heroLead} />
            </CardDescription>
          </CardHeader>
        </Card>

        {activeTopic && (
          <section
            className="topic-section"
            data-id={activeTopic.id}
            aria-labelledby={`topic-heading-${activeTopic.id}`}
          >
            <div className="topic-header">
              <div className="topic-header-top">
                <Breadcrumb>
                  <BreadcrumbList>
                    {activeTopic.stage && (
                      <Fragment>
                        <BreadcrumbItem>
                          <span>{activeTopic.stage}</span>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                      </Fragment>
                    )}
                    <BreadcrumbItem>
                      <span>{activeTopic.eyebrow}</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="topic-breadcrumb-page">
                        {activeIndex + 1} / {totalTopics}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>

                <Badge variant={isCurrentCompleted ? 'default' : 'outline'} className="topic-status-badge">
                  {isCurrentCompleted ? (
                    <CheckCircle2 className="app-icon-xs" />
                  ) : (
                    <Circle className="app-icon-xs" />
                  )}
                  <span>{isCurrentCompleted ? 'Completed' : 'In Progress'}</span>
                </Badge>
              </div>

              <h2 id={`topic-heading-${activeTopic.id}`} className="topic-heading">
                <RichText text={activeTopic.heading} />
              </h2>

              {activeTopic.goal && (
                <p className="topic-goal">
                  <strong>Goal: </strong>
                  <RichText text={activeTopic.goal} />
                </p>
              )}
            </div>

            {activeTopic.questionQuote && (
              <Card>
                <CardHeader className="question-quote-header">
                  <CardTitle className="question-quote-title">
                    <HelpCircle className="question-quote-icon" aria-hidden="true" />
                    <span>{activeTopic.questionQuote.label}</span>
                  </CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="question-quote-body">
                  <blockquote className="question-quote-blockquote">
                    <RichText text={activeTopic.questionQuote.text} />
                  </blockquote>
                </CardContent>
              </Card>
            )}

            {activeTopic.shortAnswer && (
              <Alert className="lesson-short-answer">
                <CheckCircle2 className="lesson-short-answer-icon" aria-hidden="true" />
                <AlertTitle>Short Answer</AlertTitle>
                <AlertDescription className="lesson-short-answer-desc">
                  <RichText text={activeTopic.shortAnswer} />
                </AlertDescription>
              </Alert>
            )}

            <ol className="lesson-steps-list">
              {activeTopic.steps.map((step) => (
                <StepCard key={step.stepNumber} step={step} />
              ))}
            </ol>
          </section>
        )}

        <Card size="sm">
          <CardContent className="lesson-pager">
            <Button
              id="prev-btn"
              type="button"
              variant="outline"
              disabled={isFirst}
              onClick={goPrevious}
            >
              <ArrowLeft />
              <span>Previous</span>
            </Button>

            <div className="lesson-pager-center">
              <Button
                id="complete-btn"
                type="button"
                variant={isCurrentCompleted ? 'default' : 'outline'}
                aria-pressed={isCurrentCompleted}
                onClick={handleToggleComplete}
              >
                {isCurrentCompleted && <Check />}
                <span>
                  {isCurrentCompleted ? config.completeLabelDone : config.completeLabelPending}
                </span>
              </Button>
            </div>

            <Button id="next-btn" type="button" disabled={isLast} onClick={goNext}>
              <span>{config.nextButtonLabel}</span>
              <ArrowRight />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div
        id="status-announcer"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only lesson-announcer"
      >
        {announcement}
      </div>
    </Layout>
  );
}
