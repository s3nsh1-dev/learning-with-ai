import { CheckCircle2, XCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import type { McqQuestion } from '@/types';
import { RichText } from './RichText';

export interface McqQuestionCardProps {
  question: McqQuestion;
  indexNumber: number;
  selectedOption?: number;
  isMissing: boolean;
  isGraded: boolean;
  onSelect: (optionIdx: number) => void;
}

export function McqQuestionCard({
  question,
  indexNumber,
  selectedOption,
  isMissing,
  isGraded,
  onSelect,
}: McqQuestionCardProps) {
  const isCorrect = isGraded && selectedOption === question.correct;

  return (
    <Card
      id={`card-${question.id}`}
      className={`h-full gap-0 py-0 ${
        isMissing ? 'ring-2 ring-destructive' : ''
      }`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
          >
            {indexNumber}
          </span>
          <div>
            <CardTitle className="text-sm font-semibold">Question {indexNumber}</CardTitle>
            <p className="text-xs text-muted-foreground">{question.topic}</p>
          </div>
        </div>

        {isGraded ? (
          <Badge variant={isCorrect ? 'default' : 'destructive'} className="gap-1">
            {isCorrect ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
            <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
          </Badge>
        ) : (
          <Badge variant="outline">{question.stage}</Badge>
        )}
      </CardHeader>

      <Separator />

      <CardContent className="space-y-4 p-4 sm:p-5">
        <h3 id={`q-title-${question.id}`} className="text-sm font-semibold leading-relaxed text-foreground sm:text-base">
          <RichText text={question.question} />
        </h3>

        <RadioGroup
          className="options-group space-y-2"
          name={`mcq-${question.id}`}
          aria-labelledby={`q-title-${question.id}`}
          value={selectedOption !== undefined ? String(selectedOption) : ''}
          onValueChange={(val) => onSelect(Number(val))}
        >
          {question.options.map((opt, optIdx) => {
            const inputId = `${question.id}-opt-${optIdx}`;
            const isSelected = selectedOption === optIdx;
            const isRight = optIdx === question.correct;

            let toneClass = 'border-border hover:bg-muted/50';
            if (isGraded) {
              if (isRight) {
                toneClass = 'border-emerald-500/60 bg-emerald-500/10';
              } else if (isSelected && !isRight) {
                toneClass = 'border-destructive/60 bg-destructive/10';
              }
            } else if (isSelected) {
              toneClass = 'border-primary bg-primary/5';
            }

            return (
              <Label
                key={optIdx}
                htmlFor={inputId}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm font-normal leading-relaxed transition-colors ${toneClass}`}
              >
                <RadioGroupItem id={inputId} value={String(optIdx)} className="mt-0.5 shrink-0" />
                <span className="min-w-0">
                  <RichText text={opt} />
                </span>
              </Label>
            );
          })}
        </RadioGroup>

        {isMissing && (
          <p className="text-xs font-medium text-destructive">
            Please select an answer before grading.
          </p>
        )}

        {isGraded && (
          <Alert id={`feedback-${question.id}`} variant={isCorrect ? 'default' : 'destructive'}>
            {isCorrect ? <CheckCircle2 aria-hidden="true" /> : <XCircle aria-hidden="true" />}
            <AlertDescription>
              <strong className="font-semibold">{isCorrect ? 'Correct: ' : 'Review: '}</strong>
              <RichText text={question.explanation} />
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
