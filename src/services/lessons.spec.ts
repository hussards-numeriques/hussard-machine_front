import { describe, expect, it, vi } from 'vitest';
import { fetchMasteries, practiseLesson } from './lessons';
import type { AuthorizedFetch } from './http';

const respond = (body: unknown, status = 200) =>
  vi.fn<AuthorizedFetch>(async () => new Response(JSON.stringify(body), { status }));

const silver = { lesson: 'times-tables/7', grade: 'silver', next_grade_at: '2026-12-28T00:00:00' };

describe('lessons service', () => {
  it('reads the medals by lesson', async () => {
    const authorizedFetch = respond({ masteries: [silver] });
    expect(await fetchMasteries(authorizedFetch)).toEqual({
      'times-tables/7': { grade: 'silver', nextGradeAt: '2026-12-28T00:00:00' },
    });
    expect(authorizedFetch.mock.calls[0][0]).toMatch(/\/me\/lessons$/);
  });

  it('saves a success and says whether the grade went up', async () => {
    const authorizedFetch = respond({ ...silver, upgraded: true });
    expect(await practiseLesson(authorizedFetch, 'times-tables/7')).toEqual({
      grade: 'silver',
      nextGradeAt: '2026-12-28T00:00:00',
      upgraded: true,
    });
    expect(authorizedFetch.mock.calls[0][0]).toMatch(/\/me\/lessons\/times-tables\/7$/);
    expect(authorizedFetch.mock.calls[0][1]).toEqual({ method: 'PUT' });
  });

  it('throws the API error code', async () => {
    const authorizedFetch = respond({ detail: 'SUBSCRIPTION_REQUIRED' }, 403);
    const expected = { code: 'SUBSCRIPTION_REQUIRED' };
    await expect(fetchMasteries(authorizedFetch)).rejects.toMatchObject(expected);
    await expect(practiseLesson(authorizedFetch, 'CP/doubles')).rejects.toMatchObject(expected);
  });
});
