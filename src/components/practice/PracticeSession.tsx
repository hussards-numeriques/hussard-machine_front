import React, { useCallback, useState } from 'react';
import { useUnlockedIcons } from '../../hooks/useUnlockedIcons';
import {
  answerQuestion,
  isSeriesFinished,
  nextQuestion,
  startSeries,
  timeOutQuestion,
  type SeriesLength,
} from '../../lib/practice';
import type { PracticeTopic } from '../../services/practice';
import { IconUnlockToast } from '../icons/IconUnlockToast';
import { PracticeResult } from './PracticeResult';
import { PracticeRun } from './PracticeRun';

interface PracticeSessionProps {
  topic: PracticeTopic;
  length: SeriesLength;
  timeLimitSeconds: number | null;
  onQuit: () => void;
}

export const PracticeSession: React.FC<PracticeSessionProps> = ({
  topic,
  length,
  timeLimitSeconds,
  onQuit,
}) => {
  const start = () => startSeries(topic, length, Date.now(), timeLimitSeconds);
  const [series, setSeries] = useState(start);
  const { unlockedIcons, handleIconUnlocked } = useUnlockedIcons();

  const handleAnswer = useCallback(
    (given: number, expected: number) =>
      setSeries((current) => answerQuestion(current, given, expected)),
    []
  );
  const handleNext = useCallback(() => setSeries(nextQuestion), []);
  const handleTimeOut = useCallback(() => setSeries(timeOutQuestion), []);

  return (
    <>
      {isSeriesFinished(series) ? (
        <PracticeResult
          series={series}
          onReplay={() => setSeries(start())}
          onBackToSetup={onQuit}
        />
      ) : (
        <PracticeRun
          series={series}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onQuit={onQuit}
          onTimeOut={handleTimeOut}
          onIconUnlocked={handleIconUnlocked}
        />
      )}
      <IconUnlockToast icons={unlockedIcons} />
    </>
  );
};
