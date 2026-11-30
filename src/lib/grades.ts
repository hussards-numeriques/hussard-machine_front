import type { TFunction } from 'i18next';

export const GRADES = ['BRONZE', 'SILVER', 'GOLD', 'PLATINE', 'DIAMOND'] as const;
export type Grade = (typeof GRADES)[number];

export const LEVELS = [
  'CP',
  'CE1',
  'CE2',
  'CM1',
  'CM2',
  'SIXIEME',
  'CINQUIEME',
  'QUATRIEME',
  'TROISIEME',
] as const;
export type Level = (typeof LEVELS)[number];

const GRADE_STYLES: Record<Grade, string> = {
  BRONZE: 'bg-orange-100 text-orange-900 border-orange-300',
  SILVER: 'bg-slate-100 text-slate-600 border-slate-300',
  GOLD: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  PLATINE: 'bg-violet-100 text-violet-700 border-violet-300',
  DIAMOND: 'bg-cyan-100 text-cyan-700 border-cyan-300',
};

const GRADE_BAR_COLORS: Record<Grade, string> = {
  BRONZE: 'bg-amber-700',
  SILVER: 'bg-slate-400',
  GOLD: 'bg-yellow-400',
  PLATINE: 'bg-violet-400',
  DIAMOND: 'bg-cyan-400',
};

const GRADE_BAR_LIGHT_COLORS: Record<Grade, string> = {
  BRONZE: 'bg-orange-300',
  SILVER: 'bg-slate-200',
  GOLD: 'bg-yellow-200',
  PLATINE: 'bg-violet-200',
  DIAMOND: 'bg-cyan-200',
};

const GRADE_METALS: Record<Grade, string> = {
  BRONZE: 'grade-metal-bronze',
  SILVER: 'grade-metal-silver',
  GOLD: 'grade-metal-gold',
  PLATINE: 'grade-metal-platine',
  DIAMOND: 'grade-metal-diamond',
};

const GRADE_CONFETTI_COLORS: Record<Grade, string[]> = {
  BRONZE: ['#7a4420', '#b87333', '#eab285'],
  SILVER: ['#64748b', '#b6c2d1', '#f8fafc'],
  GOLD: ['#a16207', '#eab308', '#fef08a'],
  PLATINE: ['#5b21b6', '#a78bfa', '#ede9fe'],
  DIAMOND: ['#0e7490', '#22d3ee', '#ecfeff'],
};

export const DEFAULT_GRADE_STYLE = 'bg-slate-100 text-slate-600 border-slate-300';

export const DEFAULT_GRADE_METAL = 'grade-metal-default';

const isGrade = (value: string): value is Grade => (GRADES as readonly string[]).includes(value);

export const isLevel = (value: string): value is Level =>
  (LEVELS as readonly string[]).includes(value);

export const resolveGradeLabel = (grade: string, t: TFunction): string =>
  isGrade(grade) ? t(`grades.${grade}`) : grade;

export const resolveGradeStyle = (grade: string): string =>
  isGrade(grade) ? GRADE_STYLES[grade] : DEFAULT_GRADE_STYLE;

export const resolveGradeBarColor = (grade: string): string =>
  isGrade(grade) ? GRADE_BAR_COLORS[grade] : 'bg-primary';

export const resolveGradeBarLightColor = (grade: string): string =>
  isGrade(grade) ? GRADE_BAR_LIGHT_COLORS[grade] : 'bg-primary-light';

export const resolveGradeMetal = (grade: string): string =>
  isGrade(grade) ? GRADE_METALS[grade] : DEFAULT_GRADE_METAL;

export const resolveLevelLabel = (level: string, t: TFunction, form: 'short' | 'long'): string =>
  isLevel(level) ? t(`levels.${form}.${level}`) : level;

export const resolveGradeConfettiColors = (grade: string): string[] | undefined =>
  isGrade(grade) ? GRADE_CONFETTI_COLORS[grade] : undefined;
