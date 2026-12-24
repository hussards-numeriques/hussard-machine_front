import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CountdownBadge } from '../CountdownBadge';
import { useCountdown } from '../../hooks/useCountdown';

export const QuestionClock: React.FC<{ seconds: number; onExpire?: () => void }> = ({
  seconds,
  onExpire,
}) => {
  const { t } = useTranslation();
  const [startTime] = useState(() => Date.now() / 1000);
  const remaining = useCountdown(seconds, startTime);

  useEffect(() => {
    if (remaining === 0) onExpire?.();
  }, [remaining, onExpire]);

  if (remaining === 0 && !onExpire) {
    return (
      <span
        role="status"
        className="rounded-full bg-amber-100 px-3 py-1 text-sm font-black text-amber-700"
      >
        {t('practice.timedOutTitle')}
      </span>
    );
  }
  return <CountdownBadge remainingSeconds={remaining ?? seconds} ticking />;
};
