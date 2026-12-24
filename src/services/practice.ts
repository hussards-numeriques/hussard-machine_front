import { z } from 'zod';
import type { QuestionPrompt } from '../types';
import { isLevel, type Level } from '../lib/grades';
import { isNotion, type Notion } from '../lib/notions';
import { getApiUrl } from './apiConfig';
import { questionPromptSchema } from './gameSchemas';
import type { PlayerIcon } from './icons';
import { apiErrorFrom, type AuthorizedFetch } from './http';

export type PracticeCatalog = Partial<Record<Level, Record<string, Notion[]>>>;

export type PracticeTopic =
  | { kind: 'level'; level: Level }
  | { kind: 'notion'; level: Level; notion: Notion }
  | { kind: 'timesTables'; tables: number[] };

export interface PracticeQuestion {
  notion: string;
  prompt: QuestionPrompt;
  answer: number;
  timeLimitSeconds?: number;
  unlockedIcon?: PlayerIcon;
}

type RawCatalog = Record<string, Record<string, string[]>>;

const knownNotions = (categories: Record<string, string[]>): Record<string, Notion[]> =>
  Object.fromEntries(
    Object.entries(categories)
      .map(([category, notions]) => [category, notions.filter(isNotion)] as const)
      .filter(([, notions]) => notions.length > 0)
  );

export const toPracticeCatalog = (raw: RawCatalog): PracticeCatalog =>
  Object.fromEntries(
    Object.entries(raw)
      .filter(([level]) => isLevel(level))
      .map(([level, categories]) => [level, knownNotions(categories)])
  );

const practiceCatalogSchema = z
  .record(z.string(), z.record(z.string(), z.array(z.string())))
  .transform(toPracticeCatalog);

const unlockedIconSchema = z.object({
  id: z.string(),
  rarity: z.string(),
  url: z.string(),
});

const practiceQuestionSchema = z
  .object({
    notion: z.string(),
    prompt: questionPromptSchema,
    answer: z.number().int(),
    time_limit_seconds: z.number().optional(),
    unlocked_icon: unlockedIconSchema.nullish(),
  })
  .transform(
    ({ notion, prompt, answer, time_limit_seconds, unlocked_icon }): PracticeQuestion => ({
      notion,
      prompt,
      answer,
      timeLimitSeconds: time_limit_seconds,
      unlockedIcon: unlocked_icon ?? undefined,
    })
  );

export const fetchPracticeCatalog = async (
  authorizedFetch: AuthorizedFetch
): Promise<PracticeCatalog> => {
  const response = await authorizedFetch(`${getApiUrl()}/practice/catalog`);
  if (!response.ok) {
    throw await apiErrorFrom(response, 'Failed to fetch practice catalog');
  }
  return practiceCatalogSchema.parse(await response.json());
};

const practiceTimesTablesSchema = z
  .object({ tables: z.array(z.number().int()) })
  .transform(({ tables }) => tables);

export const fetchPracticeTimesTables = async (
  authorizedFetch: AuthorizedFetch
): Promise<number[]> => {
  const response = await authorizedFetch(`${getApiUrl()}/practice/times-tables`);
  if (!response.ok) {
    throw await apiErrorFrom(response, 'Failed to fetch practice times tables');
  }
  return practiceTimesTablesSchema.parse(await response.json());
};

const questionPath = (topic: PracticeTopic): string => {
  if (topic.kind === 'level') return `/practice/levels/${topic.level}`;
  if (topic.kind === 'notion') return `/practice/notions/${topic.level}/${topic.notion}`;
  const query = new URLSearchParams(topic.tables.map((table) => ['tables', String(table)]));
  return `/practice/times-tables/question?${query.toString()}`;
};

export const fetchPracticeQuestion = async (
  authorizedFetch: AuthorizedFetch,
  topic: PracticeTopic
): Promise<PracticeQuestion> => {
  const response = await authorizedFetch(`${getApiUrl()}${questionPath(topic)}`);
  if (!response.ok) {
    throw await apiErrorFrom(response, 'Failed to fetch practice question');
  }
  return practiceQuestionSchema.parse(await response.json());
};
