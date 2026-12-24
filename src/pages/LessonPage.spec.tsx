import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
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
  fetchCompleted: vi.fn(),
  complete: vi.fn(),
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
  fetchPracticeTimesTables: vi.fn(),
}));
vi.mock('../services/lessons', () => ({
  fetchCompletedLessons: mocks.fetchCompleted,
  completeLesson: mocks.complete,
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

const PracticeProbe = () => <div>Practice {JSON.stringify(useLocation().state)}</div>;

const renderAt = (path: string) =>
  renderWithQueryClient(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lessons" element={<LessonsPage />} />
        <Route path="/lessons/:notion" element={<LessonPage />} />
        <Route path="/practice" element={<PracticeProbe />} />
        <Route path="/subscription" element={<div>Subscription page</div>} />
      </Routes>
    </MemoryRouter>
  );

const MEDAL = { name: 'Astuce maîtrisée' };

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
  await succeed(9);
  expect(mocks.complete).not.toHaveBeenCalled();
  await answer(353);
  await waitFor(() => expect(mocks.complete).toHaveBeenCalledTimes(1));
  fireEvent.click(screen.getByRole('button', { name: 'Terminer' }));
};

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  mocks.active = true;
  mocks.level = 'CM1';
  mocks.fetchCatalog.mockResolvedValue(catalog);
  mocks.fetchQuestion.mockResolvedValue(question);
  mocks.fetchCompleted.mockResolvedValue([]);
  mocks.complete.mockResolvedValue(undefined);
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
    expect(await screen.findByRole('link', { name: /Ajouter 9, 19, 99…/ })).toHaveTextContent(
      'Cours'
    );
    expect(screen.getByRole('link', { name: /Ajouter des centaines/ })).toHaveTextContent(
      'Bientôt'
    );
    expect(screen.getByText('Médailles : 0 sur 1')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Niveau'), { target: { value: 'CP' } });
    expect(screen.getByRole('link', { name: /Les doubles/ })).toHaveTextContent('Par cœur');
    expect(screen.queryByText(/Médailles/)).not.toBeInTheDocument();
  });

  it('shows the medal at the completed level only', async () => {
    mocks.fetchCompleted.mockResolvedValue([{ level: 'CE2', notion: 'addition_near_round' }]);
    renderAt('/lessons');
    await screen.findByText('Médailles : 0 sur 1');
    expect(screen.queryByRole('img', MEDAL)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Niveau'), { target: { value: 'CE2' } });
    expect(await screen.findByRole('img', MEDAL)).toBeInTheDocument();
    expect(screen.getByText('Médailles : 1 sur 1')).toBeInTheDocument();
  });

  it('stays usable when the medals cannot be loaded', async () => {
    mocks.fetchCompleted.mockRejectedValue(new Error('network'));
    renderAt('/lessons');
    fireEvent.click(await screen.findByRole('link', { name: /Ajouter 9, 19, 99…/ }));
    expect(await screen.findByRole('button', { name: "Commencer l'exercice" })).toBeEnabled();
  });
});

describe('LessonPage', () => {
  it('launches a timed drill for a notion learnt by heart', async () => {
    renderAt('/lessons/doubles');
    expect(await screen.findByText('À connaître par cœur')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "S'entraîner" }));
    expect(screen.getByText('Practice {"level":"CP","notion":"doubles"}')).toBeInTheDocument();
  });

  it('announces a lesson that is not ready and offers to practice', async () => {
    renderAt('/lessons/addition_place_value');
    expect(await screen.findByText('Bientôt disponible')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Niveau' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "S'entraîner" }));
    expect(screen.getByText(/^Practice .*addition_place_value/)).toBeInTheDocument();
  });

  it('shows the explanation, the video and the exercise', async () => {
    renderAt('/lessons/addition_near_round');
    for (const name of ["L'astuce", 'En images', 'À toi de jouer']) {
      expect(await screen.findByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Lire' })).toBeInTheDocument();
  });

  it('starts from the closest level and marks the levels already completed', async () => {
    mocks.level = 'CP';
    mocks.fetchCompleted.mockResolvedValue([{ level: 'CM1', notion: 'addition_near_round' }]);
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
    expect(screen.getByLabelText('1 réussis sur 10')).toBeInTheDocument();
    await answer(350);

    expect(screen.getByText('254 + 100 = 354')).toBeInTheDocument();
    expect(screen.getByText('354 − 1 = 353')).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 1600));
    expect(screen.getByText('354 − 1 = 353')).toBeInTheDocument();

    next();
    expect(await screen.findByPlaceholderText('?')).toBeInTheDocument();
    expect(screen.getByLabelText('1 réussis sur 10')).toBeInTheDocument();
  });

  it('uses the time limit of the back, and a timeout costs nothing', async () => {
    mocks.fetchQuestion.mockResolvedValue({ ...question, timeLimitSeconds: 1 });
    await startTraining();
    expect(await screen.findByText('Temps écoulé !', {}, { timeout: 2500 })).toBeInTheDocument();
    expect(screen.getByText('354 − 1 = 353')).toBeInTheDocument();
    expect(screen.getByLabelText('0 réussis sur 10')).toBeInTheDocument();
  });

  it('saves the medal once at 10, reveals it with its sound, and can be redone', async () => {
    await startTraining();
    await finish();

    expect(screen.getByText('Bravo, tu es entraîné !')).toBeInTheDocument();
    expect(await screen.findByText('Astuce maîtrisée')).toBeInTheDocument();
    expect(mocks.complete).toHaveBeenCalledTimes(1);
    expect(mocks.complete.mock.calls[0][1]).toEqual({
      level: 'CM1',
      notion: 'addition_near_round',
    });
    expect(mocks.play).toHaveBeenCalledWith('unlock');
    await waitFor(() => expect(mocks.fetchCompleted).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole('button', { name: "Refaire l'exercice" }));
    expect(await screen.findByLabelText('0 réussis sur 10')).toBeInTheDocument();
  });

  it('keeps the success when the medal cannot be saved, and retries', async () => {
    mocks.complete.mockRejectedValueOnce(new Error('network'));
    await startTraining();
    await finish();

    expect(screen.getByText('Bravo, tu es entraîné !')).toBeInTheDocument();
    expect(await screen.findByText("Ta médaille n'a pas pu être enregistrée.")).toBeInTheDocument();
    expect(mocks.play).not.toHaveBeenCalledWith('unlock');

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Astuce maîtrisée')).toBeInTheDocument();
    expect(mocks.complete).toHaveBeenCalledTimes(2);
  });
});
