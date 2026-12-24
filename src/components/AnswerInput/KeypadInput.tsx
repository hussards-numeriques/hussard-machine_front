import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../Button';
import { useSound } from '../../hooks/useSound';
import type { AnswerInputProps } from './port';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export const KeypadInput: React.FC<AnswerInputProps> = ({ onSubmit, disabled, onStart }) => {
  const { t } = useTranslation();
  const play = useSound();
  const [digits, setDigits] = useState('');
  const [isNegative, setIsNegative] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!disabled) {
      setDigits('');
      setIsNegative(false);
    }
  }, [disabled]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const appendDigit = (digit: string) => {
    onStart?.();
    play('tap');
    setDigits((prev) => prev + digit);
  };
  const handleBackspace = () => {
    play('tap');
    setDigits((prev) => prev.slice(0, -1));
  };

  const handleValidate = () => {
    if (digits.length === 0) return;
    const value = parseInt(digits, 10);
    onSubmit(isNegative ? -value : value);
  };

  const display = `${isNegative ? '−' : ''}${digits}`;

  return (
    <div className="space-y-4">
      <div className="flex items-stretch gap-2">
        <p
          data-testid="current-answer"
          className="flex min-h-[3.5rem] flex-1 items-center justify-end rounded-2xl border-2 border-primary-light bg-indigo-50 px-5 text-3xl font-black tabular-nums tracking-wider text-primary-dark after:ml-1 after:h-7 after:w-0.5 after:rounded-full after:bg-secondary after:content-[''] motion-safe:after:animate-pulse"
        >
          {display}
        </p>
        <Button
          variant="secondary"
          size="md"
          aria-label={t('answerInput.clear')}
          className="px-5 text-xl"
          onClick={handleBackspace}
          disabled={disabled || digits.length === 0}
        >
          ⌫
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {DIGITS.map((digit) => (
          <Button
            key={digit}
            variant="secondary"
            size="lg"
            className="min-w-0 px-0"
            onClick={() => appendDigit(digit)}
            disabled={disabled}
          >
            {digit}
          </Button>
        ))}
        <Button
          variant="secondary"
          size="lg"
          aria-label="±"
          className="min-w-0 px-0"
          onClick={() => {
            onStart?.();
            setIsNegative((s) => !s);
          }}
          disabled={disabled}
        >
          ±
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="min-w-0 px-0"
          onClick={() => appendDigit('0')}
          disabled={disabled}
        >
          0
        </Button>
        <Button
          size="lg"
          className="min-w-0 px-0"
          onClick={handleValidate}
          disabled={disabled || digits.length === 0}
        >
          {t('answerInput.submit')}
        </Button>
      </div>
    </div>
  );
};
