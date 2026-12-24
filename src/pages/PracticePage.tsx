import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mascot } from '../components/Mascot';
import { LevelSelect } from '../components/practice/LevelSelect';
import { PracticeSession } from '../components/practice/PracticeSession';
import { PracticeSetup } from '../components/practice/PracticeSetup';
import { SubscriberOnly } from '../components/subscription/SubscriberOnly';
import { usePlayerProfile } from '../hooks/usePlayerProfile';
import { usePreloadHandwriting } from '../hooks/usePreloadHandwriting';
import { LEVELS, type Level } from '../lib/grades';
import { DEFAULT_SERIES_LENGTH, type SeriesLength } from '../lib/practice';

const LevelPractice: React.FC = () => {
  const { t } = useTranslation();
  const profileLevel = usePlayerProfile().data?.level;
  const [chosenLevel, setChosenLevel] = useState<Level | null>(null);
  const [length, setLength] = useState<SeriesLength>(DEFAULT_SERIES_LENGTH);
  const [isRunning, setIsRunning] = useState(false);
  const level = chosenLevel ?? LEVELS.find((candidate) => candidate === profileLevel) ?? 'CP';
  usePreloadHandwriting();

  if (isRunning) {
    return (
      <PracticeSession
        topic={{ kind: 'level', level }}
        length={length}
        onQuit={() => setIsRunning(false)}
      />
    );
  }

  return (
    <div className="min-h-screen p-4 pt-20 max-w-md mx-auto w-full space-y-6">
      <header className="flex items-center gap-4">
        <Mascot pose="clindoeil" title="Rushy" className="w-20 h-20 shrink-0 drop-shadow" />
        <div>
          <h1 className="text-3xl font-black text-primary-dark">{t('practice.title')}</h1>
          <p className="text-sm font-semibold text-slate-500">{t('practice.subtitle')}</p>
        </div>
      </header>
      <PracticeSetup
        steps={[
          {
            key: 'level',
            title: t('practice.level'),
            content: <LevelSelect levels={LEVELS} value={level} onChange={setChosenLevel} />,
          },
        ]}
        length={length}
        lengthHint={t('practice.clockHint')}
        onLengthChange={setLength}
        onStart={() => setIsRunning(true)}
      />
    </div>
  );
};

export const PracticePage: React.FC = () => (
  <SubscriberOnly>
    <LevelPractice />
  </SubscriberOnly>
);
