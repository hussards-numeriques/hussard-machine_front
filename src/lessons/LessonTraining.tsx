import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BackControl } from '../components/BackControl';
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
import { resolvePracticeTopicLabel } from '../lib/labels';
import type { Notion } from '../lib/notions';
import {
  TYPING_GRACE_SECONDS,
  answerQuestion,
  correctCount,
  currentQuestionIndex,
  isTrainingComplete,
  nextQuestion,
  startSeries,
  timeOutQuestion,
  type PracticeSeries,
  type SeriesLength,
} from '../lib/practice';
import type { PlayerIcon } from '../services/icons';
import type { PracticeTopic } from '../services/practice';
import { LessonMedal } from './LessonMedal';
import type { ExplainTrick } from './trick';
import { TrickSteps } from './TrickSteps';

type MedalStatus = 'idle' | 'pending' | 'success' | 'error';

const TrainingSuccess: React.FC<{
  text: string;
  medalStatus: MedalStatus;
  onRetryMedal: () => void;
  onRedo: () => void;
}> = ({ text, medalStatus, onRetryMedal, onRedo }) => {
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
      <p className="text-slate-600">{text}</p>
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
  explainTrick?: ExplainTrick;
  chosenTimeLimit?: number | null;
  onSeriesChange: (update: (series: PracticeSeries) => PracticeSeries) => void;
  onComplete: () => void;
  onIconUnlocked: (icon: PlayerIcon) => void;
}

const TrainingRun: React.FC<TrainingRunProps> = ({
  series,
  explainTrick,
  chosenTimeLimit,
  onSeriesChange,
  onComplete,
  onIconUnlocked,
}) => {
  const { t, i18n } = useTranslation();
  const { topic, length: goal, pending } = series;
  const index = currentQuestionIndex(series);
  const successes = correctCount(series);
  const willComplete = isTrainingComplete(nextQuestion(series));
  const needsAnother = pending === null ? successes < goal - 1 : !willComplete;
  const question = usePracticeQuestion(series, needsAnother, onIconUnlocked);
  const [startedIndex, setStartedIndex] = useState<number | null>(null);
  const typingGrace = startedIndex === index ? TYPING_GRACE_SECONDS : 0;
  const chosenSeconds = chosenTimeLimit ? chosenTimeLimit + typingGrace : null;
  const timeLimitSeconds =
    chosenTimeLimit === undefined ? question.data?.timeLimitSeconds : chosenSeconds;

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
      <div className="flex min-h-[2rem] items-center justify-between gap-3">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-black text-primary-dark">
          {resolvePracticeTopicLabel(topic, t, i18n.language)}
        </span>
        {question.data && pending === null && timeLimitSeconds && (
          <QuestionClock key={index} seconds={timeLimitSeconds} onExpire={handleTimeOut} />
        )}
      </div>
      <ProgressSteps
        label={t('lessons.goal', { successes, goal })}
        current={successes}
        total={goal}
      />
      <PracticeQuestionCard
        question={question}
        index={index}
        pending={pending}
        nextLabel={willComplete ? t('lessons.finish') : t('practice.next')}
        explanation={
          question.data && explainTrick && <TrickSteps steps={explainTrick(question.data.prompt)} />
        }
        onStart={() => setStartedIndex(index)}
        onAnswer={handleAnswer}
        onNext={handleNext}
      />
    </>
  );
};

interface LessonTrainingProps {
  topic: PracticeTopic;
  goal: SeriesLength;
  quitLabel: string;
  successText: string;
  chosenTimeLimit?: number | null;
  explainTrick?: ExplainTrick;
  medal?: { level: Level; notion: Notion };
  onQuit: () => void;
}

export const LessonTraining: React.FC<LessonTrainingProps> = ({
  topic,
  goal,
  quitLabel,
  successText,
  chosenTimeLimit,
  explainTrick,
  medal,
  onQuit,
}) => {
  const start = () => startSeries(topic, goal, Date.now());
  const [series, setSeries] = useState(start);
  const { unlockedIcons, handleIconUnlocked } = useUnlockedIcons();
  const { mutate, status } = useCompleteLesson();

  const saveMedal = () => {
    if (medal) mutate(medal);
  };

  return (
    <div className="space-y-4">
      <BackControl label={quitLabel} onClick={onQuit} />
      {isTrainingComplete(series) ? (
        <TrainingSuccess
          text={successText}
          medalStatus={status}
          onRetryMedal={saveMedal}
          onRedo={() => setSeries(start())}
        />
      ) : (
        <TrainingRun
          series={series}
          explainTrick={explainTrick}
          chosenTimeLimit={chosenTimeLimit}
          onSeriesChange={setSeries}
          onComplete={saveMedal}
          onIconUnlocked={handleIconUnlocked}
        />
      )}
      <IconUnlockToast icons={unlockedIcons} />
    </div>
  );
};
