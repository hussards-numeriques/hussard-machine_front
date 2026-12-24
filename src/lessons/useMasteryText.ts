import { useTranslation } from 'react-i18next';
import { daysUntil } from '../lib/date';
import { isDue, type Mastery } from '../lib/mastery';

export const useMasteryText = (): ((mastery: Mastery | undefined) => string) => {
  const { t, i18n } = useTranslation();
  return (mastery) => {
    if (!mastery) return t('lessons.mastery.first');
    if (mastery.grade === 'gold' || !mastery.nextGradeAt) return t('lessons.mastery.done');
    const next = mastery.grade === 'bronze' ? 'silver' : 'gold';
    if (isDue(mastery)) return t(`lessons.mastery.due.${next}`);
    const when = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' }).format(
      daysUntil(mastery.nextGradeAt),
      'day'
    );
    return t(`lessons.mastery.wait.${next}`, { when });
  };
};
