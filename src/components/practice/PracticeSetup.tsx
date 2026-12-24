import React, { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SERIES_LENGTHS, type SeriesLength } from '../../lib/practice';
import { Button } from '../Button';
import { ChoiceButton, Step } from './PracticeSetupControls';

export interface SetupStep {
  key: string;
  title: string;
  content: ReactNode;
}

interface PracticeSetupProps {
  steps: SetupStep[];
  length: SeriesLength;
  lengthTitle?: string;
  lengthHint?: string;
  canStart?: boolean;
  footer?: ReactNode;
  onLengthChange: (length: SeriesLength) => void;
  onStart: () => void;
}

export const PracticeSetup: React.FC<PracticeSetupProps> = ({
  steps,
  length,
  lengthTitle,
  lengthHint,
  canStart = true,
  footer,
  onLengthChange,
  onStart,
}) => {
  const { t } = useTranslation();
  const lengthStep: SetupStep = {
    key: 'length',
    title: lengthTitle ?? t('practice.length'),
    content: (
      <>
        <div className="grid grid-cols-3 gap-2">
          {SERIES_LENGTHS.map((option) => (
            <ChoiceButton
              key={option}
              selected={option === length}
              onClick={() => onLengthChange(option)}
              className="text-2xl font-black"
            >
              {option}
            </ChoiceButton>
          ))}
        </div>
        {lengthHint && <p className="text-sm font-semibold text-slate-500">{lengthHint}</p>}
      </>
    ),
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-6 space-y-6">
      {[...steps, lengthStep].map((step, index) => (
        <Step key={step.key} number={index + 1} title={step.title}>
          {step.content}
        </Step>
      ))}
      {footer}
      <Button size="lg" className="w-full" disabled={!canStart} onClick={onStart}>
        {t('practice.start')}
      </Button>
    </div>
  );
};
