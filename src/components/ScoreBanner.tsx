import { AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  Progress,
} from '@/UI/UX';
import type { QuizEvaluation } from '@/types';

export function ScoreBanner({ evaluation }: { evaluation: QuizEvaluation }) {
  return (
    <Card id="score-banner">
      <CardContent className="score-banner-content">
        <Alert variant={evaluation.passed ? 'default' : 'destructive'}>
          {evaluation.passed ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
          <AlertTitle className="score-banner-title">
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

        <div className="score-stages-grid">
          {evaluation.stageScores.map((s) => {
            const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
            return (
              <Card key={s.key} size="sm">
                <CardContent className="score-stage-body">
                  <div className="score-stage-row">
                    <span className="score-stage-name">{s.key}</span>
                    <span className="score-stage-ratio">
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
          <div className="score-weak-wrap">
            <p className="score-weak-label">Topics to review</p>
            <div className="score-weak-badges">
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
