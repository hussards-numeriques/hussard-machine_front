import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { Mascot } from '../components/Mascot';
import { IconUnlockToast } from '../components/icons/IconUnlockToast';
import { PracticeQuestionCard } from '../components/practice/PracticeQuestionCard';
import { ProgressSteps } from '../components/practice/ProgressSteps';
import { QuestionClock } from '../components/practice/QuestionClock';
import { useCompleteLesson } from '../hooks/useLessons';
import { isSubscriptionRequiredError, usePracticeQuestion } from '../hooks/usePractice';
import { useSound } from '../hooks/useSound';
import { useUnlockedIcons } from '../hooks/useUnlockedIcons';
import type { Level } from '../lib/grades';
import type { Notion } from '../lib/notions';
import {
  TRAINING_GOAL,
  answerQuestion,
  correctCount,
  currentQuestionIndex,
  isTrainingComplete,
  nextQuestion,
  startSeries,
  timeOutQuestion,
  type PracticeSeries,
} from '../lib/practice';
import type { PlayerIcon } from '../services/icons';
import { LessonMedal } from './LessonMedal';
import type { ExplainTrick } from './trick';
import { TrickSteps } from './TrickSteps';

type MedalStatus = 'idle' | 'pending' | 'success' | 'error';

const TrainingSuccess: React.FC<{
  medalStatus: MedalStatus;
  onRetryMedal: () => void;
  onRedo: () => void;
}> = ({ medalStatus, onRetryMedal, onRedo }) => {
  const { t } = useTranslation();
  const play = useSound();

  useEffect(() => {
    if (medalStatus === 'success') play('unlock');
  }, [medalStatus, play]);

  useEffect(() => {
    confetti({
      particleCount: 160,
      spread: 80,
      origin: { y: 0.6 },
      disableForReducedMotion: true,
    });
    return () => {
      confetti.reset();
    };
  }, []);

  return (
    <section className="bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-8 text-center space-y-4">
      <Mascot pose="champion" title="Rushy" className="w-28 h-28 mx-auto drop-shadow" />
      <h2 role="status" className="text-2xl font-black text-emerald-600">
        {t('lessons.trainedTitle')}
      </h2>
      <p className="text-slate-600">{t('lessons.trainedText', { goal: TRAINING_GOAL })}</p>
      {medalStatus === 'success' && (
        <div className="space-y-1 animate-pop-in">
          <LessonMedal className="text-8xl" />
          <p aria-hidden="true" className="font-black text-amber-600">
            {t('lessons.medal')}
          </p>
        </div>
      )}
      {medalStatus === 'error' && (
        <div role="alert" className="space-y-2">
          <p className="text-sm font-semibold text-slate-500">{t('lessons.medalFailed')}</p>
          <Button variant="secondary" size="sm" onClick={onRetryMedal}>
            {t('practice.retry')}
          </Button>
        </div>
      )}
      <Button size="lg" className="w-full" onClick={onRedo}>
        {t('lessons.redo')}
      </Button>
      <Link
        to="/lessons"
        className="inline-block text-sm font-bold text-slate-400 hover:text-primary transition-colors"
      >
        {t('lessons.back')}
      </Link>
    </section>
  );
};

interface TrainingRunProps {
  series: PracticeSeries;
  explainTrick: ExplainTrick;
  onSeriesChange: (update: (series: PracticeSeries) => PracticeSeries) => void;
  onComplete: () => void;
  onIconUnlocked: (icon: PlayerIcon) => void;
}

const TrainingRun: React.FC<TrainingRunProps> = ({
  series,
  explainTrick,
  onSeriesChange,
  onComplete,
  onIconUnlocked,
}) => {
  const { t } = useTranslation();
  const { pending } = series;
  const index = currentQuestionIndex(series);
  const successes = correctCount(series);
  const willComplete = isTrainingComplete(nextQuestion(series));
  const question = usePracticeQuestion(series, successes < TRAINING_GOAL - 1, onIconUnlocked);
  const timeLimitSeconds = question.data?.timeLimitSeconds;

  const handleAnswer = (given: number, expected: number) => {
    const answered = answerQuestion(series, given, expected);
    onSeriesChange(() => answered);
    if (isTrainingComplete(nextQuestion(answered))) onComplete();
  };
  const handleNext = useCallback(() => onSeriesChange(nextQuestion), [onSeriesChange]);
  const handleTimeOut = useCallback(() => onSeriesChange(timeOutQuestion), [onSeriesChange]);

  if (isSubscriptionRequiredError(question.error)) {
    return <Navigate to="/subscription" replace />;
  }

  return (
    <>
      <div className="flex min-h-[2rem] justify-end">
        {pending === null && timeLimitSeconds !== undefined && (
          <QuestionClock key={index} seconds={timeLimitSeconds} onExpire={handleTimeOut} />
        )}
      </div>
      <ProgressSteps
        label={t('lessons.goal', { successes, goal: TRAINING_GOAL })}
        current={successes}
        total={TRAINING_GOAL}
      />
      <PracticeQuestionCard
        question={question}
        index={index}
        pending={pending}
        nextLabel={willComplete ? t('lessons.finish') : t('practice.next')}
        explanation={question.data && <TrickSteps steps={explainTrick(question.data.prompt)} />}
        onAnswer={handleAnswer}
        onNext={handleNext}
      />
    </>
  );
};

interface LessonTrainingProps {
  notion: Notion;
  level: Level;
  explainTrick: ExplainTrick;
  onQuit: () => void;
}

export const LessonTraining: React.FC<LessonTrainingProps> = ({
  notion,
  level,
  explainTrick,
  onQuit,
}) => {
  const { t } = useTranslation();
  const start = () =>
    startSeries({ kind: 'notion', level, notion }, TRAINING_GOAL, Date.now(), null);
  const [series, setSeries] = useState(start);
  const { unlockedIcons, handleIconUnlocked } = useUnlockedIcons();
  const { mutate, status } = useCompleteLesson();

  const saveMedal = () => mutate({ level, notion });

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onQuit}
        className="text-sm font-bold text-slate-400 hover:text-primary transition-colors"
      >
        {t('lessons.quitTraining')}
      </button>
      {isTrainingComplete(series) ? (
        <TrainingSuccess
          medalStatus={status}
          onRetryMedal={saveMedal}
          onRedo={() => setSeries(start())}
        />
      ) : (
        <TrainingRun
          series={series}
          explainTrick={explainTrick}
          onSeriesChange={setSeries}
          onComplete={saveMedal}
          onIconUnlocked={handleIconUnlocked}
        />
      )}
      <IconUnlockToast icons={unlockedIcons} />
    </div>
  );
};
