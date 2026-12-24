import { z } from 'zod';
import { MASTERY_GRADES, type Mastery } from '../lib/mastery';
import { getApiUrl } from './apiConfig';
import { apiErrorFrom, type AuthorizedFetch } from './http';

export type Masteries = Partial<Record<string, Mastery>>;

export interface PractisedLesson extends Mastery {
  upgraded: boolean;
}

const masterySchema = z.object({
  lesson: z.string(),
  grade: z.enum(MASTERY_GRADES),
  next_grade_at: z.string().nullable(),
});

const masteriesSchema = z
  .object({ masteries: z.array(masterySchema) })
  .transform(
    ({ masteries }): Masteries =>
      Object.fromEntries(
        masteries.map(({ lesson, grade, next_grade_at }) => [
          lesson,
          { grade, nextGradeAt: next_grade_at },
        ])
      )
  );

const practisedLessonSchema = masterySchema.extend({ upgraded: z.boolean() }).transform(
  ({ grade, next_grade_at, upgraded }): PractisedLesson => ({
    grade,
    nextGradeAt: next_grade_at,
    upgraded,
  })
);

export const fetchMasteries = async (authorizedFetch: AuthorizedFetch): Promise<Masteries> => {
  const response = await authorizedFetch(`${getApiUrl()}/me/lessons`);
  if (!response.ok) throw await apiErrorFrom(response, 'Failed to fetch the lesson medals');
  return masteriesSchema.parse(await response.json());
};

export const practiseLesson = async (
  authorizedFetch: AuthorizedFetch,
  lessonId: string
): Promise<PractisedLesson> => {
  const response = await authorizedFetch(`${getApiUrl()}/me/lessons/${lessonId}`, {
    method: 'PUT',
  });
  if (!response.ok) throw await apiErrorFrom(response, 'Failed to save the lesson medal');
  return practisedLessonSchema.parse(await response.json());
};
