import { useTranslation } from 'react-i18next';
import type { Locale } from '../../i18n/locale';
import { isLocale } from '../../i18n/locale';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr, type LessonTexts } from './fr';
import { it } from './it';
import { ptBR } from './pt-BR';

export const LESSON_TEXTS: Record<Locale, LessonTexts> = { fr, en, es, it, 'pt-BR': ptBR, de };

export const useLessonTexts = (): LessonTexts => {
  const { language } = useTranslation().i18n;
  return isLocale(language) ? LESSON_TEXTS[language] : fr;
};
