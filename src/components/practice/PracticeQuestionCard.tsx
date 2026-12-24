import React, { useEffect, useState, type ReactNode } from 'react';
import confetti from 'canvas-confetti';
import { useTranslation } from 'react-i18next';
import { AnswerInput } from '../AnswerInput';
import { Button } from '../Button';
import { Mascot } from '../Mascot';
import { QuestionPrompt } from '../QuestionPrompt/QuestionPrompt';
import { cn } from '../../lib/utils';
import { formatInteger } from '../../lib/mathFormat';
import { resolveApiErrorMessage } from '../../lib/labels';
import { cheerFor, type PendingAnswer } from '../../lib/practice';
import type { usePracticeQuestion } from '../../hooks/usePractice';

const CORRECT_AUTO_ADVANCE_MS = 1400;
const TIMED_OUT_LOCK_MS = 800;

const CorrectFeedback: React.FC<{
  questionIndex: number;
  nextLabel: string;
  onNext: () => void;
}> = ({ questionIndex, nextLabel, onNext }) => {
  const { t } = useTranslation();

  useEffect(() => {
    confetti({
      particleCount: 40,
      spread: 60,
      startVelocity: 25,
      origin: { y: 0.45 },
      disableForReducedMotion: true,
    });
    const timeout = window.setTimeout(onNext, CORRECT_AUTO_ADVANCE_MS);
    return () => {
      window.clearTimeout(timeout);
      confetti.reset();
    };
  }, [onNext]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-3 animate-pop-in">
        <Mascot pose="champion" size={72} title="Rushy" />
        <p role="status" className="text-4xl font-black text-emerald-500">
          {t(`practice.cheers.${cheerFor(questionIndex)}`)}
        </p>
      </div>
      <Button variant="success" size="lg" className="w-full" onClick={onNext}>
        {nextLabel}
      </Button>
    </div>
  );
};

const WrongFeedback: React.FC<{
  title: string;
  encouragement: string;
  given: number | null;
  answer: number;
  nextLabel: string;
  lockMs: number;
  explanation?: ReactNode;
  onNext: () => void;
}> = ({ title, encouragement, given, answer, nextLabel, lockMs, explanation, onNext }) => {
  const { t } = useTranslation();
  const [unlocked, setUnlocked] = useState(lockMs === 0);

  useEffect(() => {
    if (lockMs === 0) return;
    const timeout = window.setTimeout(() => setUnlocked(true), lockMs);
    return () => window.clearTimeout(timeout);
  }, [lockMs]);

  return (
    <div className="space-y-4 animate-pop-in">
      <p role="status" className="text-2xl font-black text-amber-600">
        {title}
      </p>
      <div className={cn('grid gap-3', given === null ? 'grid-cols-1' : 'grid-cols-2')}>
        {given !== null && (
          <div className="rounded-2xl bg-slate-50 p-3 space-y-1">
            <span className="block text-xs font-bold uppercase text-slate-400">
              {t('practice.yourAnswer')}
            </span>
            <span className="block text-3xl font-black text-slate-400 line-through tabular-nums">
              {formatInteger(given)}
            </span>
          </div>
        )}
        <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3 space-y-1">
          <span className="block text-xs font-bold uppercase text-emerald-700">
            {t('practice.rightAnswer')}
          </span>
          <span
            data-testid="practice-correction"
            className="block text-3xl font-black text-emerald-600 tabular-nums"
          >
            {formatInteger(answer)}
          </span>
        </div>
      </div>
      {explanation}
      <div className="flex items-center justify-center gap-2">
        <Mascot pose="clindoeil" size={40} title="Rushy" />
        <p className="text-sm font-semibold text-slate-500">{encouragement}</p>
      </div>
      <Button
        key={unlocked ? 'unlocked' : 'locked'}
        size="lg"
        className="w-full"
        disabled={!unlocked}
        autoFocus={unlocked}
        onClick={onNext}
      >
        {nextLabel}
      </Button>
    </div>
  );
};

interface PracticeQuestionCardProps {
  question: ReturnType<typeof usePracticeQuestion>;
  index: number;
  pending: PendingAnswer | null;
  nextLabel: string;
  explanation?: ReactNode;
  onStart?: () => void;
  onAnswer: (given: number, expected: number) => void;
  onNext: () => void;
}

export const PracticeQuestionCard: React.FC<PracticeQuestionCardProps> = ({
  question,
  index,
  pending,
  nextLabel,
  explanation,
  onStart,
  onAnswer,
  onNext,
}) => {
  const { t } = useTranslation();

  const renderBody = () => {
    if (question.isError) {
      return (
        <div className="space-y-4">
          <p className="font-bold text-rose-600">
            {resolveApiErrorMessage(question.error, t('practice.questionFailed'), t)}
          </p>
          <Button onClick={() => void question.refetch()}>{t('practice.retry')}</Button>
        </div>
      );
    }
    if (!question.data) {
      return (
        <div className="py-10 text-slate-400 text-lg font-bold animate-pulse">
          {t('common.loading')}
        </div>
      );
    }
    const { notion, prompt, answer } = question.data;
    return (
      <>
        <QuestionPrompt
          key={`prompt-${index}`}
          notion={notion}
          prompt={prompt}
          className="text-[clamp(2.25rem,12vw,3.75rem)] animate-pop-in"
        />
        {pending === null && (
          <AnswerInput
            key={`input-${index}`}
            onSubmit={(given) => onAnswer(given, answer)}
            onStart={onStart}
            disabled={false}
          />
        )}
        {pending?.kind === 'answered' && pending.outcome === 'correct' && (
          <CorrectFeedback questionIndex={index} nextLabel={nextLabel} onNext={onNext} />
        )}
        {pending?.kind === 'answered' && pending.outcome === 'incorrect' && (
          <WrongFeedback
            title={t('practice.wrongTitle')}
            encouragement={t('practice.wrongEncouragement')}
            given={pending.given}
            answer={answer}
            nextLabel={nextLabel}
            lockMs={0}
            explanation={explanation}
            onNext={onNext}
          />
        )}
        {pending?.kind === 'timedOut' && (
          <WrongFeedback
            title={t('practice.timedOutTitle')}
            encouragement={t('practice.timedOutEncouragement')}
            given={null}
            answer={answer}
            nextLabel={nextLabel}
            lockMs={TIMED_OUT_LOCK_MS}
            explanation={explanation}
            onNext={onNext}
          />
        )}
      </>
    );
  };

  return (
    <section
      className={cn(
        'bg-white rounded-3xl shadow-xl border-2 p-6 text-center space-y-6 transition-colors duration-300',
        pending === null && 'border-slate-100',
        pending?.kind === 'answered' &&
          pending.outcome === 'correct' &&
          'border-emerald-300 bg-emerald-50/40',
        (pending?.kind === 'timedOut' ||
          (pending?.kind === 'answered' && pending.outcome === 'incorrect')) &&
          'border-amber-300'
      )}
    >
      {renderBody()}
    </section>
  );
};
