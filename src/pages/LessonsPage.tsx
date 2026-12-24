import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mascot } from '../components/Mascot';
import { PracticeCatalogGate } from '../components/practice/PracticeCatalogGate';
import { LevelSelect } from '../components/practice/PracticeNotionControls';
import { usePlayerProfile } from '../hooks/usePlayerProfile';
import { useIsLessonCompleted } from '../hooks/useLessons';
import { LessonMedal } from '../lessons/LessonMedal';
import { LESSONS, type Lesson } from '../lessons/registry';
import { LEVELS, type Level } from '../lib/grades';
import { resolveNotionLabel, resolveQuestionCategoryLabel } from '../lib/labels';
import { cn } from '../lib/utils';
import type { PracticeCatalog } from '../services/practice';

const BADGE_CLASSES: Record<Lesson['kind'], string> = {
  available: 'bg-emerald-100 text-emerald-700',
  recall: 'bg-primary/10 text-primary-dark',
  comingSoon: 'bg-slate-100 text-slate-500',
};

const LessonList: React.FC<{ catalog: PracticeCatalog }> = ({ catalog }) => {
  const { t } = useTranslation();
  const profileLevel = usePlayerProfile().data?.level;
  const [chosenLevel, setChosenLevel] = useState<Level | null>(null);
  const levels = LEVELS.filter((level) => catalog[level] !== undefined);
  const level = chosenLevel ?? levels.find((candidate) => candidate === profileLevel) ?? levels[0];
  const isCompleted = useIsLessonCompleted();
  const medalNotions = Object.values(catalog[level] ?? {})
    .flat()
    .filter((notion) => LESSONS[notion].kind === 'available');
  const earned = medalNotions.filter((notion) => isCompleted(level, notion)).length;

  return (
    <div className="min-h-screen p-4 pt-20 max-w-2xl mx-auto w-full space-y-6">
      <header className="flex items-center gap-4">
        <Mascot pose="clindoeil" title="Rushy" className="w-20 h-20 shrink-0 drop-shadow" />
        <div>
          <h1 className="text-3xl font-black text-primary-dark">{t('lessons.title')}</h1>
          <p className="text-sm font-semibold text-slate-500">{t('lessons.subtitle')}</p>
        </div>
      </header>

      <LevelSelect levels={levels} value={level} onChange={setChosenLevel} />

      {medalNotions.length > 0 && (
        <p className="text-center text-sm font-black text-slate-500">
          {t('lessons.medalCount', { earned, total: medalNotions.length })}
        </p>
      )}

      {Object.entries(catalog[level] ?? {}).map(([category, notions]) => (
        <section
          key={category}
          className="bg-white rounded-3xl shadow-lg border-2 border-slate-100 p-6 space-y-3"
        >
          <h2 className="text-xl font-black text-slate-700">
            {resolveQuestionCategoryLabel(category, t)}
          </h2>
          <ul className="space-y-2">
            {notions.map((notion) => (
              <li key={notion}>
                <Link
                  to={`/lessons/${notion}`}
                  state={{ level }}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 p-3 font-bold text-slate-700 transition-colors hover:border-primary"
                >
                  <span className="flex items-center gap-2">
                    {resolveNotionLabel(notion, t)}
                    {isCompleted(level, notion) && <LessonMedal className="text-2xl" />}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-3 py-1 text-xs font-black',
                      BADGE_CLASSES[LESSONS[notion].kind]
                    )}
                  >
                    {t(`lessons.status.${LESSONS[notion].kind}`)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export const LessonsPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <PracticeCatalogGate title={t('lessons.title')} errorMessage={t('lessons.loadFailed')}>
      {(catalog) => <LessonList catalog={catalog} />}
    </PracticeCatalogGate>
  );
};
