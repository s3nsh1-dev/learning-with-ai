import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, HelpCircle } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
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
        <div className="flex flex-col">
          <div className="space-y-2.5 p-3">
            <p className="text-xs font-medium leading-snug text-sidebar-foreground">
              {config.sidebarTitle}
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium tracking-wide text-muted-foreground">
                {config.sidebarProgressLabel}
              </span>
              <Badge variant="outline" className="font-mono text-[11px]">
                {completedCount}/{totalTopics}
              </Badge>
            </div>
            <Progress
              value={progressPct}
              aria-label={`${completedCount} of ${totalTopics} completed`}
            />
          </div>

          <Separator />

          <nav aria-label={config.navAriaLabel} className="pb-4">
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
                          className="h-auto py-2 [&>span:last-child]:whitespace-normal"
                        >
                          {isDone ? (
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="size-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className="leading-snug">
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
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold tracking-tight sm:text-2xl">
              <h1>
                <RichText text={config.heroTitle} />
              </h1>
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed sm:text-base">
              <RichText text={config.heroLead} />
            </CardDescription>
          </CardHeader>
        </Card>

        {activeTopic && (
          <section
            className="topic-section space-y-5"
            data-id={activeTopic.id}
            aria-labelledby={`topic-heading-${activeTopic.id}`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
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
                      <BreadcrumbPage className="font-mono text-xs">
                        {activeIndex + 1} / {totalTopics}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>

                <Badge variant={isCurrentCompleted ? 'default' : 'outline'} className="gap-1">
                  {isCurrentCompleted ? (
                    <CheckCircle2 className="size-3" />
                  ) : (
                    <Circle className="size-3" />
                  )}
                  <span>{isCurrentCompleted ? 'Completed' : 'In Progress'}</span>
                </Badge>
              </div>

              <h2
                id={`topic-heading-${activeTopic.id}`}
                className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
              >
                <RichText text={activeTopic.heading} />
              </h2>

              {activeTopic.goal && (
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  <strong className="font-semibold text-foreground">Goal: </strong>
                  <RichText text={activeTopic.goal} />
                </p>
              )}
            </div>

            {activeTopic.questionQuote && (
              <Card>
                <CardHeader className="py-3.5">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    <HelpCircle className="size-4 text-primary" aria-hidden="true" />
                    <span>{activeTopic.questionQuote.label}</span>
                  </CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="pt-4">
                  <blockquote className="border-l-2 border-primary/40 pl-3 text-sm italic leading-relaxed text-foreground sm:text-base">
                    <RichText text={activeTopic.questionQuote.text} />
                  </blockquote>
                </CardContent>
              </Card>
            )}

            {activeTopic.shortAnswer && (
              <Alert className="border-emerald-500/40 bg-emerald-500/5">
                <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <AlertTitle>Short Answer</AlertTitle>
                <AlertDescription className="text-foreground">
                  <RichText text={activeTopic.shortAnswer} />
                </AlertDescription>
              </Alert>
            )}

            <ol className="space-y-4">
              {activeTopic.steps.map((step) => (
                <StepCard key={step.stepNumber} step={step} />
              ))}
            </ol>
          </section>
        )}

        <Card size="sm">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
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

            <div className="flex items-center gap-2">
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
        className="sr-only fixed top-0 left-0"
      >
        {announcement}
      </div>
    </Layout>
  );
}
