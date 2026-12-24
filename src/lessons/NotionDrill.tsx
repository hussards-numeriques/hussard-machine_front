import React, { useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LevelSelect } from '../components/practice/LevelSelect';
import { PracticeSetup, type SetupStep } from '../components/practice/PracticeSetup';
import {
  PracticeTablesPicker,
  type TimesTablesState,
} from '../components/practice/PracticeTablesPicker';
import { PracticeTimeLimit } from '../components/practice/PracticeTimeLimit';
import { isSubscriptionRequiredError, usePracticeTimesTables } from '../hooks/usePractice';
import {
  DEFAULT_SERIES_LENGTH,
  DEFAULT_TIME_LIMIT_SECONDS,
  type SeriesLength,
  type TimeLimitSetting,
} from '../lib/practice';
import type { PracticeTopic } from '../services/practice';
import { LessonTraining } from './LessonTraining';
import type { LessonContentProps } from './registry';
import { LESSON_PAGE_CLASS } from './layout';

const TablesStep: React.FC<{
  selected: number[];
  onChange: (tables: number[]) => void;
}> = ({ selected, onChange }) => {
  const { data, error, isError, refetch } = usePracticeTimesTables();
  if (isSubscriptionRequiredError(error)) return <Navigate to="/subscription" replace />;

  const failed: TimesTablesState = isError
    ? { status: 'error', onRetry: () => void refetch() }
    : { status: 'loading' };
  return (
    <PracticeTablesPicker
      state={data ? { status: 'ready', tables: data } : failed}
      selected={selected}
      onChange={onChange}
    />
  );
};

interface NotionDrillProps extends LessonContentProps {
  isTimed: boolean;
  children: ReactNode;
}

export const NotionDrill: React.FC<NotionDrillProps> = ({
  notion,
  levels,
  level,
  onLevelChange,
  isTimed,
  children,
}) => {
  const { t } = useTranslation();
  const [tables, setTables] = useState<number[]>([]);
  const [length, setLength] = useState<SeriesLength>(DEFAULT_SERIES_LENGTH);
  const [timeLimit, setTimeLimit] = useState<TimeLimitSetting>({
    enabled: isTimed,
    seconds: DEFAULT_TIME_LIMIT_SECONDS,
  });
  const [isRunning, setIsRunning] = useState(false);
  const isTables = notion === 'multiplication_tables';
  const topic: PracticeTopic = isTables
    ? { kind: 'timesTables', tables }
    : { kind: 'notion', level, notion };

  if (isRunning) {
    return (
      <div className={LESSON_PAGE_CLASS}>
        <LessonTraining
          topic={topic}
          goal={length}
          quitLabel={t('practice.backToSetup')}
          successText={t('lessons.drilledText', { goal: length })}
          chosenTimeLimit={timeLimit.enabled ? timeLimit.seconds : null}
          onQuit={() => setIsRunning(false)}
        />
      </div>
    );
  }

  const steps: SetupStep[] = [];
  if (isTables) {
    steps.push({
      key: 'tables',
      title: t('practice.tables'),
      content: <TablesStep selected={tables} onChange={setTables} />,
    });
  } else if (levels.length > 1) {
    steps.push({
      key: 'level',
      title: t('practice.level'),
      content: <LevelSelect levels={levels} value={level} onChange={onLevelChange} />,
    });
  }
  steps.push({
    key: 'timeLimit',
    title: t('practice.timeLimit'),
    content: <PracticeTimeLimit setting={timeLimit} onChange={setTimeLimit} />,
  });

  return (
    <div className={LESSON_PAGE_CLASS}>
      {children}
      <PracticeSetup
        steps={steps}
        length={length}
        lengthTitle={t('lessons.goalTitle')}
        lengthHint={t('lessons.goalHint')}
        canStart={!isTables || tables.length > 0}
        onLengthChange={setLength}
        onStart={() => setIsRunning(true)}
      />
    </div>
  );
};
