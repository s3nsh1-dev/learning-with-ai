import { CheckCircle2, XCircle } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  RadioGroup,
  RadioGroupItem,
  Separator,
} from '@/UI/UX';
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
      className={`mcq-q-card ${isMissing ? 'mcq-q-card--missing' : ''}`}
    >
      <CardHeader className="mcq-q-header">
        <div className="mcq-q-meta">
          <span aria-hidden="true" className="mcq-q-index">
            {indexNumber}
          </span>
          <div>
            <CardTitle className="mcq-q-title">Question {indexNumber}</CardTitle>
            <p className="mcq-q-topic">{question.topic}</p>
          </div>
        </div>

        {isGraded ? (
          <Badge variant={isCorrect ? 'default' : 'destructive'} className="mcq-q-badge">
            {isCorrect ? <CheckCircle2 className="app-icon-xs" /> : <XCircle className="app-icon-xs" />}
            <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
          </Badge>
        ) : (
          <Badge variant="outline">{question.stage}</Badge>
        )}
      </CardHeader>

      <Separator />

      <CardContent className="mcq-q-content">
        <h3 id={`q-title-${question.id}`} className="mcq-q-prompt">
          <RichText text={question.question} />
        </h3>

        <RadioGroup
          className="options-group mcq-options"
          name={`mcq-${question.id}`}
          aria-labelledby={`q-title-${question.id}`}
          value={selectedOption !== undefined ? String(selectedOption) : ''}
          onValueChange={(val) => onSelect(Number(val))}
        >
          {question.options.map((opt, optIdx) => {
            const inputId = `${question.id}-opt-${optIdx}`;
            const isSelected = selectedOption === optIdx;
            const isRight = optIdx === question.correct;

            let toneClass = '';
            if (isGraded) {
              if (isRight) {
                toneClass = 'mcq-option--correct';
              } else if (isSelected && !isRight) {
                toneClass = 'mcq-option--wrong';
              }
            } else if (isSelected) {
              toneClass = 'mcq-option--selected';
            }

            return (
              <Label
                key={optIdx}
                htmlFor={inputId}
                className={`mcq-option ${toneClass}`}
              >
                <RadioGroupItem id={inputId} value={String(optIdx)} className="mcq-option-radio" />
                <span className="mcq-option-text">
                  <RichText text={opt} />
                </span>
              </Label>
            );
          })}
        </RadioGroup>

        {isMissing && (
          <p className="mcq-missing-msg">
            Please select an answer before grading.
          </p>
        )}

        {isGraded && (
          <Alert id={`feedback-${question.id}`} variant={isCorrect ? 'default' : 'destructive'}>
            {isCorrect ? <CheckCircle2 aria-hidden="true" /> : <XCircle aria-hidden="true" />}
            <AlertDescription>
              <strong className="mcq-feedback-strong">{isCorrect ? 'Correct: ' : 'Review: '}</strong>
              <RichText text={question.explanation} />
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
