import React, { useEffect, useState } from 'react';
import { CountdownBadge } from '../CountdownBadge';
import { useCountdown } from '../../hooks/useCountdown';

export const QuestionClock: React.FC<{ seconds: number; onExpire: () => void }> = ({
  seconds,
  onExpire,
}) => {
  const [startTime] = useState(() => Date.now() / 1000);
  const remaining = useCountdown(seconds, startTime);

  useEffect(() => {
    if (remaining === 0) onExpire();
  }, [remaining, onExpire]);

  return <CountdownBadge remainingSeconds={remaining ?? seconds} ticking />;
};
