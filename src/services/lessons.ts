import { z } from 'zod';
import { isLevel, type Level } from '../lib/grades';
import { isNotion, type Notion } from '../lib/notions';
import { getApiUrl } from './apiConfig';
import { apiErrorFrom, type AuthorizedFetch } from './http';

export interface CompletedLesson {
  level: Level;
  notion: Notion;
}

const completedLessonsSchema = z
  .object({ completed: z.array(z.object({ level: z.string(), notion: z.string() })) })
  .transform(({ completed }) =>
    completed.flatMap(({ level, notion }): CompletedLesson[] =>
      isLevel(level) && isNotion(notion) ? [{ level, notion }] : []
    )
  );

export const fetchCompletedLessons = async (
  authorizedFetch: AuthorizedFetch
): Promise<CompletedLesson[]> => {
  const response = await authorizedFetch(`${getApiUrl()}/me/lessons`);
  if (!response.ok) throw await apiErrorFrom(response, 'Failed to fetch completed lessons');
  return completedLessonsSchema.parse(await response.json());
};

export const completeLesson = async (
  authorizedFetch: AuthorizedFetch,
  { level, notion }: CompletedLesson
): Promise<void> => {
  const response = await authorizedFetch(`${getApiUrl()}/me/lessons/${level}/${notion}`, {
    method: 'PUT',
  });
  if (!response.ok) throw await apiErrorFrom(response, 'Failed to save the completed lesson');
};
