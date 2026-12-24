import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePlayerProfile } from '../hooks/usePlayerProfile';
import { isSubscriptionRequiredError, usePracticeTimesTables } from '../hooks/usePractice';
import { useResolvedAnswerInputMode } from '../hooks/useAnswerInputMode';
import { digitRecognitionPort } from '../services/digit-recognition';
import type { PlayerIcon } from '../services/icons';
import { useUnlockedIcons } from '../hooks/useUnlockedIcons';
import type { PracticeCatalog, PracticeTopic } from '../services/practice';
import { PracticeCatalogGate } from '../components/practice/PracticeCatalogGate';
import { PracticeSetup } from '../components/practice/PracticeSetup';
import type { TimesTablesState } from '../components/practice/PracticeTablesPicker';
import { IconUnlockToast } from '../components/icons/IconUnlockToast';
import { PracticeRun } from '../components/practice/PracticeRun';
import { PracticeResult } from '../components/practice/PracticeResult';
import { LESSONS } from '../lessons/registry';
import { isLevel, type Level } from '../lib/grades';
import {
  DEFAULT_SERIES_LENGTH,
  answerQuestion,
  defaultTimeLimits,
  isSeriesFinished,
  nextQuestion,
  parsePracticePreset,
  resolveTimeLimitSeconds,
  startSeries,
  timeOutQuestion,
  type PracticeChoice,
  type PracticeMode,
  type PracticeSeries,
  type SeriesLength,
} from '../lib/practice';

type DraftChoice = Omit<PracticeChoice, 'level'> & { level: Level | null };

const resolveTimesTablesState = ({
  data,
  isError,
  refetch,
}: ReturnType<typeof usePracticeTimesTables>): TimesTablesState => {
  if (data) return { status: 'ready', tables: data };
  if (isError) return { status: 'error', onRetry: () => void refetch() };
  return { status: 'loading' };
};

interface PracticeFlowProps {
  catalog: PracticeCatalog;
  onIconUnlocked: (icon: PlayerIcon) => void;
}

const PracticeFlow: React.FC<PracticeFlowProps> = ({ catalog, onIconUnlocked }) => {
  const preset = parsePracticePreset(useLocation().state);
  const timesTables = usePracticeTimesTables();
  const profileLevel = usePlayerProfile().data?.level;
  const inputMode = useResolvedAnswerInputMode();
  const [draft, setDraft] = useState<DraftChoice>({
    level: preset?.level ?? null,
    category: null,
    notion: preset?.notion ?? null,
  });
  const [mode, setMode] = useState<PracticeMode>(
    preset?.notion === 'multiplication_tables' ? 'timesTables' : 'notion'
  );
  const [selectedTables, setSelectedTables] = useState<number[]>([]);
  const [timeLimits, setTimeLimits] = useState(() =>
    defaultTimeLimits(preset !== null && LESSONS[preset.notion].kind === 'recall')
  );
  const [length, setLength] = useState<SeriesLength>(DEFAULT_SERIES_LENGTH);
  const [series, setSeries] = useState<PracticeSeries | null>(null);

  useEffect(() => {
    if (inputMode === 'handwriting') digitRecognitionPort.preload().catch(() => {});
  }, [inputMode]);

  const handleAnswer = useCallback(
    (given: number, expected: number) =>
      setSeries((current) => current && answerQuestion(current, given, expected)),
    []
  );
  const handleNext = useCallback(
    () => setSeries((current) => current && nextQuestion(current)),
    []
  );
  const handleTimeOut = useCallback(
    () => setSeries((current) => current && timeOutQuestion(current)),
    []
  );
  const handleStart = (topic: PracticeTopic) =>
    setSeries(startSeries(topic, length, Date.now(), resolveTimeLimitSeconds(timeLimits[mode])));
  const handleReplay = () =>
    setSeries(
      (current) =>
        current && startSeries(current.topic, current.length, Date.now(), current.timeLimitSeconds)
    );
  const handleBackToSetup = () => setSeries(null);

  if (isSubscriptionRequiredError(timesTables.error)) {
    return <Navigate to="/subscription" replace />;
  }

  if (series !== null) {
    return isSeriesFinished(series) ? (
      <PracticeResult series={series} onReplay={handleReplay} onBackToSetup={handleBackToSetup} />
    ) : (
      <PracticeRun
        series={series}
        onAnswer={handleAnswer}
        onNext={handleNext}
        onQuit={handleBackToSetup}
        onTimeOut={handleTimeOut}
        onIconUnlocked={onIconUnlocked}
      />
    );
  }

  const choice: PracticeChoice = {
    ...draft,
    level:
      draft.level ?? (profileLevel !== undefined && isLevel(profileLevel) ? profileLevel : 'CP'),
  };

  return (
    <PracticeSetup
      catalog={catalog}
      timesTables={resolveTimesTablesState(timesTables)}
      mode={mode}
      choice={choice}
      selectedTables={selectedTables}
      length={length}
      timeLimit={timeLimits[mode]}
      onModeChange={setMode}
      onChoiceChange={setDraft}
      onTablesChange={setSelectedTables}
      onLengthChange={setLength}
      onTimeLimitChange={(setting) => setTimeLimits((current) => ({ ...current, [mode]: setting }))}
      onStart={handleStart}
    />
  );
};

export const PracticePage: React.FC = () => {
  const { t } = useTranslation();
  const { unlockedIcons, handleIconUnlocked } = useUnlockedIcons();

  return (
    <>
      <PracticeCatalogGate title={t('practice.title')} errorMessage={t('practice.catalogFailed')}>
        {(catalog) => <PracticeFlow catalog={catalog} onIconUnlocked={handleIconUnlocked} />}
      </PracticeCatalogGate>
      <IconUnlockToast icons={unlockedIcons} />
    </>
  );
};
