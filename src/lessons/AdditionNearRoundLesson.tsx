import React from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { formatBinary, formatInteger, OPERATOR_SYMBOLS } from '../lib/mathFormat';
import { cn } from '../lib/utils';
import { LessonPicture } from './LessonPicture';
import type { VideoScene } from './LessonVideo';
import { MethodLesson } from './MethodLesson';
import type { LessonContentProps } from './registry';
import { explainAdditionNearRound, roundAbove, written } from './trick';

const EXAMPLES = [
  [47, 9],
  [36, 28],
  [254, 99],
] as const;

const SCENE_SECONDS = 5;

const FAMILY = [9, 19, 99, 8, 18, 38] as const;

const nearRoundJumps = (left: number, right: number) => {
  const round = roundAbove(right);
  return { round, extra: round - right, landing: left + round };
};

const exampleScenes = (left: number, right: number, t: TFunction): VideoScene[] => {
  const calculation = formatBinary('add', left, right);
  const { round, extra, landing } = nearRoundJumps(left, right);
  const jump = { from: left, to: landing };
  return [
    {
      caption: t('lessons.additionNearRound.think', { calculation }),
      seconds: SCENE_SECONDS,
      picture: (
        <p className="text-5xl font-black text-slate-800 animate-pop-in">{calculation} = ?</p>
      ),
    },
    {
      caption: t('lessons.additionNearRound.jump', {
        round: formatInteger(round),
        calculation: written('add', left, round),
      }),
      seconds: SCENE_SECONDS,
      picture: <LessonPicture picture={{ kind: 'line', jumps: [jump] }} />,
    },
    {
      caption: t('lessons.additionNearRound.stepBack', {
        extra: formatInteger(extra),
        calculation: written('subtract', landing, extra),
      }),
      seconds: SCENE_SECONDS,
      picture: (
        <LessonPicture
          picture={{ kind: 'line', jumps: [jump, { from: landing, to: left + right }] }}
        />
      ),
    },
  ];
};

const TenDots: React.FC = () => (
  <div className="flex flex-col items-center gap-4 rounded-2xl bg-canvas p-4">
    <div aria-hidden="true" className="grid grid-cols-5 gap-2">
      {Array.from({ length: 10 }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-8 w-8 rounded-full',
            index < 9 ? 'bg-primary' : 'border-4 border-dashed border-rose-400'
          )}
        />
      ))}
    </div>
    <p className="text-2xl font-black text-slate-800">
      {formatInteger(9)} = {formatInteger(10)}{' '}
      <span className="text-rose-500">
        {OPERATOR_SYMBOLS.subtract} {formatInteger(1)}
      </span>
    </p>
  </div>
);

const Family: React.FC = () => (
  <ul className="space-y-1 text-xl font-black tabular-nums">
    {FAMILY.map((added) => {
      const { round, extra } = nearRoundJumps(0, added);
      return (
        <li key={added} className="grid grid-cols-[4rem_1rem_1fr] items-center gap-2">
          <span className="text-slate-800">
            {OPERATOR_SYMBOLS.add} {formatInteger(added)}
          </span>
          <span className="text-slate-400">=</span>
          <span className="text-primary">
            {OPERATOR_SYMBOLS.add} {formatInteger(round)}{' '}
            <span className="text-rose-500">
              {OPERATOR_SYMBOLS.subtract} {formatInteger(extra)}
            </span>
          </span>
        </li>
      );
    })}
  </ul>
);

const Explanation: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 text-slate-600 leading-relaxed">
      <p>{t('lessons.additionNearRound.why')}</p>
      <TenDots />
      <ol className="list-decimal space-y-1 pl-5 font-semibold marker:font-black marker:text-primary">
        <li>{t('lessons.additionNearRound.method1')}</li>
        <li>{t('lessons.additionNearRound.method2')}</li>
        <li>{t('lessons.additionNearRound.method3')}</li>
      </ol>
      <p>{t('lessons.additionNearRound.family')}</p>
      <Family />
    </div>
  );
};

export const AdditionNearRoundLesson: React.FC<LessonContentProps> = (props) => {
  const { t } = useTranslation();
  return (
    <MethodLesson
      {...props}
      explanation={<Explanation />}
      scenes={EXAMPLES.flatMap(([left, right]) => exampleScenes(left, right, t))}
      explainTrick={explainAdditionNearRound}
    />
  );
};
