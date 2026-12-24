import React, { useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mascot } from '../components/Mascot';
import { PracticeCatalogGate } from '../components/practice/PracticeCatalogGate';
import { usePlayerProfile } from '../hooks/usePlayerProfile';
import { useIsLessonCompleted } from '../hooks/useLessons';
import { usePreloadHandwriting } from '../hooks/usePreloadHandwriting';
import { LessonMedal } from '../lessons/LessonMedal';
import { NotionDrill } from '../lessons/NotionDrill';
import { LESSONS } from '../lessons/registry';
import { LEVELS, type Level } from '../lib/grades';
import { resolveNotionLabel } from '../lib/labels';
import { isNotion, type Notion } from '../lib/notions';
import { closestLevel, teachingLevels } from '../lib/practice';

const PAGE = 'min-h-screen p-4 pt-20 max-w-md mx-auto w-full space-y-5';

const LessonNotice: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <section className="bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-8 text-center space-y-4">
    <Mascot pose="determine" title="Rushy" className="w-24 h-24 mx-auto drop-shadow" />
    <h2 className="text-xl font-black text-slate-700">{title}</h2>
    <p className="text-slate-600">{text}</p>
  </section>
);

const LessonView: React.FC<{ notion: Notion; levels: Level[] }> = ({ notion, levels }) => {
  const { t } = useTranslation();
  const requestedLevel = (useLocation().state as { level?: unknown } | null)?.level;
  const profileLevel = usePlayerProfile().data?.level;
  const isCompleted = useIsLessonCompleted();
  const [chosenLevel, setChosenLevel] = useState<Level | null>(null);
  const preferredLevel = LEVELS.find((level) => level === (requestedLevel ?? profileLevel));
  const level = chosenLevel ?? closestLevel(levels, preferredLevel ?? levels[0]);
  const lesson = LESSONS[notion];
  const contentProps = { notion, levels, level, onLevelChange: setChosenLevel };
  usePreloadHandwriting();

  const header = (
    <header className="space-y-1">
      <Link
        to="/lessons"
        className="text-sm font-bold text-slate-400 hover:text-primary transition-colors"
      >
        {t('lessons.back')}
      </Link>
      <div className="flex items-center gap-3">
        <h1 className="text-3xl font-black text-primary-dark">{resolveNotionLabel(notion, t)}</h1>
        {isCompleted(level, notion) && <LessonMedal className="text-4xl" />}
      </div>
    </header>
  );

  if (lesson.kind === 'available') {
    return (
      <div className={PAGE}>
        {header}
        <lesson.Content {...contentProps} />
      </div>
    );
  }

  return (
    <NotionDrill {...contentProps} isTimed={lesson.kind === 'recall'}>
      {header}
      <LessonNotice
        title={t(`lessons.${lesson.kind}.title`)}
        text={t(`lessons.${lesson.kind}.text`)}
      />
    </NotionDrill>
  );
};

export const LessonPage: React.FC = () => {
  const { t } = useTranslation();
  const { notion } = useParams();

  return (
    <PracticeCatalogGate title={t('lessons.title')} errorMessage={t('lessons.loadFailed')}>
      {(catalog) => {
        const levels = isNotion(notion) ? teachingLevels(catalog, notion) : [];
        return isNotion(notion) && levels.length > 0 ? (
          <LessonView key={notion} notion={notion} levels={levels} />
        ) : (
          <Navigate to="/lessons" replace />
        );
      }}
    </PracticeCatalogGate>
  );
};
