import { describe, expect, it, vi } from 'vitest';
import { completeLesson, fetchCompletedLessons } from './lessons';
import type { AuthorizedFetch } from './http';

const respond = (body: unknown, status = 200) =>
  vi.fn<AuthorizedFetch>(
    async () => new Response(status === 204 ? null : JSON.stringify(body), { status })
  );

describe('lessons service', () => {
  it('reads the completed lessons and ignores unknown levels and notions', async () => {
    const authorizedFetch = respond({
      completed: [
        { level: 'CE2', notion: 'addition_near_round', completed_at: '2026-12-24T10:00:00Z' },
        { level: 'LYCEE', notion: 'addition_near_round', completed_at: '2026-12-24T10:00:00Z' },
        { level: 'CE2', notion: 'future_notion', completed_at: '2026-12-24T10:00:00Z' },
      ],
    });

    expect(await fetchCompletedLessons(authorizedFetch)).toEqual([
      { level: 'CE2', notion: 'addition_near_round' },
    ]);
    expect(authorizedFetch.mock.calls[0][0]).toMatch(/\/me\/lessons$/);
  });

  it('marks a lesson as completed', async () => {
    const authorizedFetch = respond(null, 204);
    await completeLesson(authorizedFetch, { level: 'CM1', notion: 'addition_near_round' });
    expect(authorizedFetch.mock.calls[0][0]).toMatch(/\/me\/lessons\/CM1\/addition_near_round$/);
    expect(authorizedFetch.mock.calls[0][1]).toEqual({ method: 'PUT' });
  });

  it('throws the API error code', async () => {
    const authorizedFetch = respond({ detail: 'SUBSCRIPTION_REQUIRED' }, 403);
    await expect(fetchCompletedLessons(authorizedFetch)).rejects.toMatchObject({
      code: 'SUBSCRIPTION_REQUIRED',
    });
    await expect(
      completeLesson(authorizedFetch, { level: 'CM1', notion: 'addition_near_round' })
    ).rejects.toMatchObject({ code: 'SUBSCRIPTION_REQUIRED' });
  });
});
