import { ArrowUp, CheckCircle2, RotateCcw } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { McqQuestionCard } from '@/components/McqQuestionCard';
import { ScoreBanner } from '@/components/ScoreBanner';
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/UI/UX';
import { MCQ_GLOSSARY, MCQ_QUESTIONS, MCQ_STAGES, MCQ_STORAGE_KEY } from '@/data/questions';
import { useQuizState } from '@/hooks/useQuizState';
import type { StageKey } from '@/types';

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
      window.scrollTo(0, 0);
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
      <div className="mcq-stack">
        <Card>
          <CardHeader>
            <CardTitle className="mcq-hero-title">
              <h1>Stages 2–4 MCQ Assessment</h1>
            </CardTitle>
            <CardDescription className="mcq-hero-desc">
              Check your understanding of gateway isolation, upstream healthchecks, timing logs, gzip compression, and Vite cache splitting.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card size="sm">
          <CardContent className="mcq-progress-card">
            <div className="mcq-progress-row">
              <span className="mcq-progress-label">Questions answered</span>
              <span className="mcq-progress-count">
                {answeredCount} / {totalQuestions}
              </span>
            </div>
            <Progress
              value={progressPct}
              aria-label={`${answeredCount} of ${totalQuestions} questions answered`}
            />

            <Separator />

            <Tabs
              value={stageFilter}
              onValueChange={(val) => setStageFilter(val as 'all' | StageKey)}
            >
              <TabsList className="mcq-tabs-list">
                <TabsTrigger value="all">All Stages ({totalQuestions})</TabsTrigger>
                {MCQ_STAGES.map((stage) => {
                  const count = MCQ_QUESTIONS.filter((q) => q.stage === stage.key).length;
                  return (
                    <TabsTrigger key={stage.key} value={stage.key}>
                      {stage.key} ({count})
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        {showWarning && (
          <Alert id="warning-msg" variant="destructive">
            <AlertDescription>
              Please answer all {totalQuestions} questions before grading ({missingIds.size} remaining).
            </AlertDescription>
          </Alert>
        )}

        {evaluation && <ScoreBanner evaluation={evaluation} />}

        <form aria-labelledby="quiz-form-title" onSubmit={handleSubmit} className="mcq-form">
          <h2 id="quiz-form-title" className="sr-only mcq-form-title">
            Assessment Questions
          </h2>

          {visibleStages.map((stage) => {
            const stageQuestions = MCQ_QUESTIONS.filter((q) => q.stage === stage.key);
            return (
              <section key={stage.key} aria-labelledby={`stage-heading-${stage.key}`} className="mcq-stage-section">
                <div>
                  <p className="mcq-stage-chip">{stage.chipLabel}</p>
                  <h2 id={`stage-heading-${stage.key}`} className="mcq-stage-heading">
                    {stage.title}
                  </h2>
                </div>

                <div className="mcq-questions-grid">
                  {stageQuestions.map((q) => {
                    const globalIndex = MCQ_QUESTIONS.findIndex((item) => item.id === q.id) + 1;
                    return (
                      <McqQuestionCard
                        key={q.id}
                        question={q}
                        indexNumber={globalIndex}
                        selectedOption={answers[q.id]}
                        isMissing={missingIds.has(q.id)}
                        isGraded={evaluation !== null}
                        onSelect={(optIdx) => selectOption(q.id, optIdx)}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}

          <Card size="sm">
            <CardContent className="mcq-actions">
              <Button id="reset-btn" type="button" variant="outline" onClick={resetQuiz}>
                <RotateCcw />
                <span>Clear Answers</span>
              </Button>
              <Button id="submit-btn" type="submit">
                <CheckCircle2 />
                <span>Grade Answers</span>
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Scroll to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mcq-scroll-top"
          >
            <ArrowUp />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Scroll to top</TooltipContent>
      </Tooltip>
    </Layout>
  );
}
