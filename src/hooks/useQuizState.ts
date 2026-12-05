import { useCallback, useMemo, useState } from 'react';
import type { McqQuestion, QuizEvaluation, StageMeta } from '../types';

export type QuizAnswers = Record<string, number>;

export function useQuizState(storageKey: string, questions: McqQuestion[], stages: StageMeta[]) {
  const validIds = useMemo(() => new Set(questions.map((q) => q.id)), [questions]);

  const [answers, setAnswers] = useState<QuizAnswers>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || '{}') as Record<string, unknown>;
      const cleaned: QuizAnswers = {};
      for (const [k, v] of Object.entries(raw)) {
        if (validIds.has(k) && typeof v === 'number' && Number.isInteger(v)) {
          cleaned[k] = v;
        }
      }
      return cleaned;
    } catch {
      return {};
    }
  });

  const [missingIds, setMissingIds] = useState<Set<string>>(() => new Set());
  const [showWarning, setShowWarning] = useState(false);
  const [evaluation, setEvaluation] = useState<QuizEvaluation | null>(null);

  const selectOption = useCallback(
    (questionId: string, optionIdx: number) => {
      setAnswers((prev) => {
        const next = { ...prev, [questionId]: optionIdx };
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      setMissingIds((prev) => {
        if (!prev.has(questionId)) return prev;
        const next = new Set(prev);
        next.delete(questionId);
        return next;
      });
      setShowWarning(false);
    },
    [storageKey],
  );

  const submitQuiz = useCallback((): { valid: boolean; firstMissingId?: string } => {
    const unanswered = questions.filter((q) => !(q.id in answers));
    if (unanswered.length > 0) {
      setMissingIds(new Set(unanswered.map((q) => q.id)));
      setShowWarning(true);
      return { valid: false, firstMissingId: unanswered[0]?.id };
    }

    setMissingIds(new Set());
    setShowWarning(false);

    let totalCorrect = 0;
    const correctMap = new Map<string, number>();
    const totalMap = new Map<string, number>();
    const weakTopics: string[] = [];

    for (const q of questions) {
      totalMap.set(q.stage, (totalMap.get(q.stage) ?? 0) + 1);
      if (answers[q.id] === q.correct) {
        totalCorrect += 1;
        correctMap.set(q.stage, (correctMap.get(q.stage) ?? 0) + 1);
      } else {
        weakTopics.push(`${q.stage}: ${q.topic}`);
      }
    }

    const percentage = Math.round((totalCorrect / questions.length) * 100);
    setEvaluation({
      totalCorrect,
      totalQuestions: questions.length,
      percentage,
      passed: percentage >= 80,
      stageScores: stages.map((s) => ({
        key: s.key,
        correct: correctMap.get(s.key) ?? 0,
        total: totalMap.get(s.key) ?? 0,
      })),
      weakTopics,
    });

    return { valid: true };
  }, [answers, questions, stages]);

  const resetQuiz = useCallback(() => {
    setAnswers({});
    setMissingIds(new Set());
    setShowWarning(false);
    setEvaluation(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  return {
    answers,
    answeredCount: Object.keys(answers).length,
    totalQuestions: questions.length,
    missingIds,
    showWarning,
    evaluation,
    selectOption,
    submitQuiz,
    resetQuiz,
  };
}
