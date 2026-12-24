import React, { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { ChoiceButton } from '../components/practice/PracticeSetupControls';
import { useNotionMedal } from '../hooks/useLessons';
import { resolveLevelLabel } from '../lib/grades';
import { lessonIdOf } from '../lib/mastery';
import { TRAINING_GOAL } from '../lib/practice';
import { LessonMedal } from './LessonMedal';
import { LessonTraining } from './LessonTraining';
import { LessonVideo, type VideoScene } from './LessonVideo';
import { MasteryStatus } from './MasteryStatus';
import type { LessonContentProps } from './registry';
import type { PracticeTopic } from '../services/practice';
import type { ExplainTrick } from './trick';

interface MethodLessonProps extends LessonContentProps {
  explanation: ReactNode;
  scenes: VideoScene[];
  explainTrick: ExplainTrick;
}

const LessonPart: React.FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <section className="bg-white rounded-3xl shadow-lg border-2 border-slate-100 p-6 space-y-4">
    <h2 className="text-xl font-black text-slate-700">{title}</h2>
    {children}
  </section>
);

export const MethodLesson: React.FC<MethodLessonProps> = ({
  notion,
  levels,
  level,
  onLevelChange,
  explanation,
  scenes,
  explainTrick,
}) => {
  const { t } = useTranslation();
  const medalOf = useNotionMedal();
  const topic: PracticeTopic = { kind: 'notion', level, notion };
  const lessonId = lessonIdOf(topic);
  const [isTraining, setIsTraining] = useState(false);

  if (isTraining) {
    return (
      <LessonTraining
        topic={topic}
        goal={TRAINING_GOAL}
        quitLabel={t('lessons.quitTraining')}
        successText={t('lessons.trainedText', { goal: TRAINING_GOAL })}
        explainTrick={explainTrick}
        lessonId={lessonId}
        onQuit={() => setIsTraining(false)}
      />
    );
  }

  return (
    <>
      <LessonPart title={t('lessons.explanationTitle')}>{explanation}</LessonPart>
      <LessonPart title={t('lessons.videoTitle')}>
        <LessonVideo scenes={scenes} />
      </LessonPart>
      <LessonPart title={t('lessons.trainingTitle')}>
        <p className="text-slate-600">{t('lessons.trainingText', { goal: TRAINING_GOAL })}</p>
        {levels.length > 1 && (
          <div role="group" aria-label={t('practice.level')} className="grid grid-cols-2 gap-2">
            {levels.map((option) => (
              <ChoiceButton
                key={option}
                selected={option === level}
                onClick={() => onLevelChange(option)}
                className="flex items-center justify-center gap-2"
              >
                {resolveLevelLabel(option, t, 'short')}
                {medalOf(option, notion).grade && (
                  <LessonMedal {...medalOf(option, notion)} className="text-xl" />
                )}
              </ChoiceButton>
            ))}
          </div>
        )}
        <MasteryStatus lessonId={lessonId} />
        <Button size="lg" className="w-full" onClick={() => setIsTraining(true)}>
          {t('lessons.startTraining')}
        </Button>
      </LessonPart>
    </>
  );
};
