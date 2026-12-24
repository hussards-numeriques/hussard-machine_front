import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LessonPage } from './LessonPage';
import { LessonsPage } from './LessonsPage';
import { renderWithQueryClient } from '../test-utils';
import type { PracticeCatalog, PracticeQuestion } from '../services/practice';

const mocks = vi.hoisted(() => ({
  active: true,
  level: 'CM1',
  play: vi.fn(),
  fetchCatalog: vi.fn(),
  fetchQuestion: vi.fn(),
  fetchMasteries: vi.fn(),
  practise: vi.fn(),
}));

vi.mock('canvas-confetti', () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }));
vi.mock('../hooks/useSound', () => ({ useSound: () => mocks.play }));
vi.mock('../contexts/useAuth', () => {
  const client = { authorizedFetch: vi.fn() };
  return { useAuth: () => ({ client, isAuthenticated: true, isLoading: false }) };
});
vi.mock('../hooks/useSubscription', () => ({
  SUBSCRIPTION_STATUS_QUERY_KEY: ['subscription-status'],
  useSubscriptionStatus: () => ({ data: { active: mocks.active }, isLoading: false }),
}));
vi.mock('../hooks/usePlayerProfile', () => ({
  usePlayerProfile: () => ({ data: { level: mocks.level } }),
}));
vi.mock('../services/practice', () => ({
  fetchPracticeCatalog: mocks.fetchCatalog,
  fetchPracticeQuestion: mocks.fetchQuestion,
  fetchPracticeTimesTables: async () => [6, 7],
}));
vi.mock('../services/lessons', () => ({
  fetchMasteries: mocks.fetchMasteries,
  practiseLesson: mocks.practise,
}));

const catalog: PracticeCatalog = {
  CP: { double: ['doubles'] },
  CE2: { addition: ['addition_near_round'] },
  CM1: { addition: ['addition_near_round', 'addition_place_value'] },
};

const question: PracticeQuestion = {
  notion: 'addition_near_round',
  prompt: { type: 'operation', operator: 'add', left: 254, right: 99 },
  answer: 353,
  timeLimitSeconds: 12,
};

const renderAt = (path: string) =>
  renderWithQueryClient(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lessons" element={<LessonsPage />} />
        <Route path="/lessons/:notion" element={<LessonPage />} />
        <Route path="/subscription" element={<div>Subscription page</div>} />
      </Routes>
    </MemoryRouter>
  );

const MEDAL = { name: 'Médaille de bronze' };
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000 - 60_000).toISOString();
const bronze = { grade: 'bronze', nextGradeAt: inDays(2) };

const startTraining = async () => {
  renderAt('/lessons/addition_near_round');
  fireEvent.click(await screen.findByRole('button', { name: "Commencer l'exercice" }));
};

const answer = async (value: number) => {
  fireEvent.change(await screen.findByPlaceholderText('?'), { target: { value: String(value) } });
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
};

const next = () => fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));

const succeed = async (times: number) => {
  for (let index = 0; index < times; index++) {
    await answer(353);
    next();
  }
};

const finish = async () => {
  await succeed(4);
  expect(mocks.practise).not.toHaveBeenCalled();
  await answer(353);
  await waitFor(() => expect(mocks.practise).toHaveBeenCalledTimes(1));
  fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
};

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  mocks.active = true;
  mocks.level = 'CM1';
  mocks.fetchCatalog.mockResolvedValue(catalog);
  mocks.fetchQuestion.mockResolvedValue(question);
  mocks.fetchMasteries.mockResolvedValue({});
  mocks.practise.mockResolvedValue({ ...bronze, upgraded: true });
});

describe('lesson access', () => {
  it.each(['/lessons', '/lessons/addition_near_round'])(
    'sends a non-subscriber from %s to the subscription page',
    (path) => {
      mocks.active = false;
      renderAt(path);
      expect(screen.getByText('Subscription page')).toBeInTheDocument();
      expect(mocks.fetchCatalog).not.toHaveBeenCalled();
    }
  );

  it.each(['/lessons/unknown', '/lessons/gcd'])('sends %s back to the list', async (path) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { name: 'Cours' })).toBeInTheDocument();
  });
});

describe('LessonsPage', () => {
  it('lists the notions of the level with their status, and counts available medals only', async () => {
    renderAt('/lessons');
    expect(await screen.findByRole('link', { name: /Ajouter 8, 9, 18, 19…/ })).toHaveTextContent(
      'Cours'
    );
    expect(screen.getByRole('link', { name: /Compléter une centaine/ })).toHaveTextContent('Cours');
    expect(screen.getByText('Médailles : 0 sur 2')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Niveau'), { target: { value: 'CP' } });
    expect(screen.getByRole('link', { name: /Les doubles/ })).toHaveTextContent('Par cœur');
    expect(screen.getByText('Médailles : 0 sur 1')).toBeInTheDocument();
  });

  it('shows the medal at the completed level only', async () => {
    mocks.fetchMasteries.mockResolvedValue({ 'CE2/addition_near_round': bronze });
    renderAt('/lessons');
    await screen.findByText('Médailles : 0 sur 2');
    expect(screen.queryByRole('img', MEDAL)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Niveau'), { target: { value: 'CE2' } });
    expect(await screen.findByRole('img', MEDAL)).toBeInTheDocument();
    expect(screen.getByText('Médailles : 1 sur 1')).toBeInTheDocument();
  });

  it('invites the child to refresh a lesson once two days have passed', async () => {
    mocks.fetchMasteries.mockResolvedValue({
      'CM1/addition_near_round': { grade: 'silver', nextGradeAt: inDays(-1) },
    });
    renderAt('/lessons');
    const link = screen.findByRole('link', { name: /Ajouter 8, 9, 18, 19….*À réactiver/ });
    fireEvent.click(await link);
    expect(
      await screen.findByText("C'est le moment : refais l'exercice pour passer à l'or !")
    ).toBeInTheDocument();
  });

  it('gives the times tables the lowest medal of all the tables', async () => {
    mocks.fetchCatalog.mockResolvedValue({ CM1: { multiplication: ['multiplication_tables'] } });
    mocks.fetchMasteries.mockResolvedValue({
      'times-tables/6': { grade: 'gold', nextGradeAt: null },
      'times-tables/7': bronze,
    });
    renderAt('/lessons');
    expect(await screen.findByRole('img', MEDAL)).toBeInTheDocument();
  });

  it('stays usable when the medals cannot be loaded', async () => {
    mocks.fetchMasteries.mockRejectedValue(new Error('network'));
    renderAt('/lessons');
    fireEvent.click(await screen.findByRole('link', { name: /Ajouter 8, 9, 18, 19…/ }));
    expect(await screen.findByRole('button', { name: "Commencer l'exercice" })).toBeEnabled();
  });
});

describe('LessonPage', () => {
  it('shows the explanation, the video and the exercise', async () => {
    renderAt('/lessons/addition_near_round');
    for (const name of ["L'astuce", 'En images', 'À toi de jouer']) {
      expect(await screen.findByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Lire' })).toBeInTheDocument();
  });

  it('starts from the closest level and marks the levels already completed', async () => {
    mocks.level = 'CP';
    mocks.fetchMasteries.mockResolvedValue({ 'CM1/addition_near_round': bronze });
    renderAt('/lessons/addition_near_round');

    const levels = within(await screen.findByRole('group', { name: 'Niveau' }));
    const ce2 = levels.getByRole('button', { name: /CE2/ });
    const cm1 = levels.getByRole('button', { name: /CM1/ });
    expect(ce2).toHaveAttribute('aria-pressed', 'true');
    expect(await within(cm1).findByRole('img', MEDAL)).toBeInTheDocument();
    expect(within(ce2).queryByRole('img', MEDAL)).not.toBeInTheDocument();
    expect(screen.getAllByRole('img', MEDAL)).toHaveLength(1);

    fireEvent.click(cm1);
    expect(screen.getAllByRole('img', MEDAL)).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: "Commencer l'exercice" }));
    await screen.findByPlaceholderText('?');
    expect(mocks.fetchQuestion.mock.calls[0][1]).toEqual({
      kind: 'notion',
      level: 'CM1',
      notion: 'addition_near_round',
    });
  });

  it('offers no level choice when a single level teaches the notion', async () => {
    mocks.fetchCatalog.mockResolvedValue({ CE2: catalog.CE2 });
    renderAt('/lessons/addition_near_round');
    await screen.findByRole('button', { name: "Commencer l'exercice" });
    expect(screen.queryByRole('group', { name: 'Niveau' })).not.toBeInTheDocument();
  });
});

describe('lesson training', () => {
  it('details the trick after a miss, waits for the child and keeps the progress', async () => {
    await startTraining();
    await succeed(1);
    expect(screen.getByLabelText('1 réussis sur 5')).toBeInTheDocument();
    await answer(350);

    expect(screen.getByText('254 + 100 = 354')).toBeInTheDocument();
    expect(screen.getByText('354 − 1 = 353')).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 1600));
    expect(screen.getByText('354 − 1 = 353')).toBeInTheDocument();

    next();
    expect(await screen.findByPlaceholderText('?')).toBeInTheDocument();
    expect(screen.getByLabelText('1 réussis sur 5')).toBeInTheDocument();
  });

  it('uses the time limit of the back, and a timeout costs nothing', async () => {
    mocks.fetchQuestion.mockResolvedValue({ ...question, timeLimitSeconds: 1 });
    await startTraining();
    expect(await screen.findByText('Temps écoulé !', {}, { timeout: 2500 })).toBeInTheDocument();
    expect(screen.getByText('354 − 1 = 353')).toBeInTheDocument();
    expect(screen.getByLabelText('0 réussis sur 5')).toBeInTheDocument();
  });

  it('saves the medal once at 5, reveals it with its sound, and can be redone', async () => {
    await startTraining();
    await finish();

    expect(screen.getByText('Bravo, tu es entraîné !')).toBeInTheDocument();
    expect(await screen.findByRole('img', MEDAL)).toBeInTheDocument();
    expect(mocks.practise).toHaveBeenCalledTimes(1);
    expect(mocks.practise.mock.calls[0][1]).toBe('CM1/addition_near_round');
    expect(mocks.play).toHaveBeenCalledWith('unlock');
    await waitFor(() => expect(mocks.fetchMasteries).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole('button', { name: "Refaire l'exercice" }));
    expect(await screen.findByLabelText('0 réussis sur 5')).toBeInTheDocument();
  });

  it('keeps the medal and says when to come back when the child revises too early', async () => {
    mocks.practise.mockResolvedValue({ ...bronze, upgraded: false });
    await startTraining();
    await finish();
    expect(
      await screen.findByText("Rejoue après-demain pour passer à l'argent.")
    ).toBeInTheDocument();
    expect(mocks.play).not.toHaveBeenCalledWith('unlock');
  });

  it('keeps the success when the medal cannot be saved, and retries', async () => {
    mocks.practise.mockRejectedValueOnce(new Error('network'));
    await startTraining();
    await finish();

    expect(screen.getByText('Bravo, tu es entraîné !')).toBeInTheDocument();
    expect(await screen.findByText("Ta médaille n'a pas pu être enregistrée.")).toBeInTheDocument();
    expect(mocks.play).not.toHaveBeenCalledWith('unlock');

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('img', MEDAL)).toBeInTheDocument();
    expect(mocks.practise).toHaveBeenCalledTimes(2);
  });
});
