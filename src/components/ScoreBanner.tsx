import { AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { QuizEvaluation } from '@/types';

export function ScoreBanner({ evaluation }: { evaluation: QuizEvaluation }) {
  return (
    <Card id="score-banner">
      <CardContent className="space-y-4">
        <Alert variant={evaluation.passed ? 'default' : 'destructive'}>
          {evaluation.passed ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
          <AlertTitle className="text-base font-bold">
            Score: {evaluation.totalCorrect}/{evaluation.totalQuestions} ({evaluation.percentage}%)
          </AlertTitle>
          <AlertDescription>
            {evaluation.passed
              ? 'Strong mastery of gateway isolation, upstream logging, gzip compression, and asset caching.'
              : 'Review the missed questions below and revisit matching topics before advancing.'}
          </AlertDescription>
          <AlertAction>
            <Button asChild size="sm" variant="outline">
              <Link to="/">
                <ArrowLeft />
                <span>Review Lesson</span>
              </Link>
            </Button>
          </AlertAction>
        </Alert>

        <div className="grid gap-3 sm:grid-cols-3">
          {evaluation.stageScores.map((s) => {
            const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
            return (
              <Card key={s.key} size="sm">
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">{s.key}</span>
                    <span className="font-mono text-muted-foreground">
                      {s.correct}/{s.total}
                    </span>
                  </div>
                  <Progress value={pct} />
                </CardContent>
              </Card>
            );
          })}
        </div>

        {evaluation.weakTopics.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Topics to review
            </p>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.weakTopics.map((topic) => (
                <Badge key={topic} variant="outline">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
