import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { resolvePracticeTopicLabel } from '../../lib/labels';
import {
  TYPING_GRACE_SECONDS,
  currentQuestionIndex,
  isLastQuestion,
  type PracticeSeries,
} from '../../lib/practice';
import type { PlayerIcon } from '../../services/icons';
import { isSubscriptionRequiredError, usePracticeQuestion } from '../../hooks/usePractice';
import { PracticeQuestionCard } from './PracticeQuestionCard';
import { ProgressSteps } from './ProgressSteps';
import { QuestionClock } from './QuestionClock';

interface PracticeRunProps {
  series: PracticeSeries;
  onAnswer: (given: number, expected: number) => void;
  onNext: () => void;
  onQuit: () => void;
  onTimeOut: () => void;
  onIconUnlocked: (icon: PlayerIcon) => void;
}

export const PracticeRun: React.FC<PracticeRunProps> = ({
  series,
  onAnswer,
  onNext,
  onQuit,
  onTimeOut,
  onIconUnlocked,
}) => {
  const { t, i18n } = useTranslation();
  const question = usePracticeQuestion(series, !isLastQuestion(series), onIconUnlocked);
  const index = currentQuestionIndex(series);
  const nextLabel = isLastQuestion(series) ? t('practice.seeResult') : t('practice.next');
  const { topic, pending } = series;
  const isLevelRun = topic.kind === 'level';
  const timeLimitSeconds = isLevelRun
    ? (question.data?.timeLimitSeconds ?? null)
    : series.timeLimitSeconds;
  const [startedIndex, setStartedIndex] = useState<number | null>(null);
  const typingGrace = !isLevelRun && startedIndex === index ? TYPING_GRACE_SECONDS : 0;
  const clockActive = question.data !== undefined && pending === null;

  if (isSubscriptionRequiredError(question.error)) {
    return <Navigate to="/subscription" replace />;
  }

  return (
    <div className="min-h-screen p-4 pt-20 max-w-md mx-auto w-full space-y-5">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-black text-primary-dark">
          {resolvePracticeTopicLabel(topic, t, i18n.language)}
        </span>
        {clockActive && timeLimitSeconds !== null && (
          <QuestionClock
            key={index}
            seconds={timeLimitSeconds + typingGrace}
            onExpire={onTimeOut}
          />
        )}
        <button
          type="button"
          onClick={onQuit}
          className="shrink-0 text-sm font-bold text-slate-400 hover:text-primary transition-colors"
        >
          {t('practice.quit')}
        </button>
      </div>

      <ProgressSteps
        label={t('practice.progress', { current: index + 1, total: series.length })}
        current={index}
        total={series.length}
      />

      <PracticeQuestionCard
        question={question}
        index={index}
        pending={pending}
        nextLabel={nextLabel}
        onStart={() => setStartedIndex(index)}
        onAnswer={onAnswer}
        onNext={onNext}
      />
    </div>
  );
};
