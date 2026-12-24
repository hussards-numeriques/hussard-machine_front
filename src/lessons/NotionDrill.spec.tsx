import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LessonPage } from '../pages/LessonPage';
import { ANSWER_INPUT_MODE_STORAGE_KEY } from '../hooks/useAnswerInputMode';
import { renderWithQueryClient } from '../test-utils';
import { ApiError } from '../services/http';
import type { PracticeCatalog, PracticeQuestion } from '../services/practice';

const mocks = vi.hoisted(() => ({
  active: true,
  fetchCatalog: vi.fn(),
  fetchQuestion: vi.fn(),
  fetchTimesTables: vi.fn(),
}));

vi.mock('canvas-confetti', () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }));

vi.mock('../contexts/useAuth', () => ({
  useAuth: () => ({
    client: { authorizedFetch: vi.fn() },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

vi.mock('../hooks/useSubscription', () => ({
  SUBSCRIPTION_STATUS_QUERY_KEY: ['subscription-status'],
  useSubscriptionStatus: () => ({
    data: { active: mocks.active, expires_at: null },
    isLoading: false,
  }),
}));

vi.mock('../hooks/usePlayerProfile', () => ({
  usePlayerProfile: () => ({ data: { level: 'CM1' } }),
}));

vi.mock('../services/practice', () => ({
  fetchPracticeCatalog: mocks.fetchCatalog,
  fetchPracticeQuestion: mocks.fetchQuestion,
  fetchPracticeTimesTables: mocks.fetchTimesTables,
}));

const catalog: PracticeCatalog = {
  CE2: { multiplication: ['multiplication_tables'], division: ['division_tables'] },
  CM1: {
    division: ['division_tables'],
    double: ['doubles'],
    addition: ['addition_place_value'],
  },
};

const doubleOf = (value: number): PracticeQuestion => ({
  notion: 'doubles',
  prompt: { type: 'double', value },
  answer: value * 2,
});

const renderPage = (notion = 'doubles') =>
  renderWithQueryClient(
    <MemoryRouter initialEntries={[`/lessons/${notion}`]}>
      <Routes>
        <Route path="/lessons/:notion" element={<LessonPage />} />
        <Route path="/subscription" element={<div>Subscription page</div>} />
      </Routes>
    </MemoryRouter>
  );

const table = (value: number) => screen.getByRole('button', { name: `Table de ${value}` });

const answer = async (value: number) => {
  fireEvent.change(await screen.findByPlaceholderText('?'), { target: { value: String(value) } });
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
};

const clickWhenEnabled = async (name: string) => {
  await waitFor(() => expect(screen.getByRole('button', { name })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name }));
};

const setSeconds = (value: string) => {
  const field = screen.getByLabelText('Secondes par question');
  fireEvent.change(field, { target: { value } });
  fireEvent.blur(field);
};

describe('NotionDrill', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mocks.fetchCatalog.mockResolvedValue(catalog);
    mocks.fetchTimesTables.mockResolvedValue([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    let value = 0;
    mocks.fetchQuestion.mockImplementation(async () => doubleOf(++value));
  });

  it('gives 12 seconds per question to a notion learnt by heart', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: "C'est parti !" }));
    expect(await screen.findByText('Question 1 sur 10')).toBeInTheDocument();
    expect(await screen.findByText(/^1[12]s$/)).toBeInTheDocument();
    expect(mocks.fetchQuestion.mock.calls[0][1]).toEqual({
      kind: 'notion',
      level: 'CM1',
      notion: 'doubles',
    });
  });

  it('has no clock by default while the lesson is not written', async () => {
    renderPage('addition_place_value');
    expect(await screen.findByText('Bientôt disponible')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "C'est parti !" }));
    expect(await screen.findByText('Question 1 sur 10')).toBeInTheDocument();
    expect(screen.queryByText(/^\d+s$/)).not.toBeInTheDocument();
  });

  it('lets the child pick the level when several teach the notion', async () => {
    renderPage('division_tables');
    fireEvent.change(await screen.findByLabelText('Niveau'), { target: { value: 'CE2' } });
    fireEvent.click(screen.getByRole('button', { name: "C'est parti !" }));
    await waitFor(() =>
      expect(mocks.fetchQuestion.mock.calls[0][1]).toMatchObject({ level: 'CE2' })
    );
  });

  it('plays the chosen times tables, and keeps the choices for the next series', async () => {
    renderPage('multiplication_tables');
    await screen.findByRole('button', { name: 'Table de 6' });
    const start = screen.getByRole('button', { name: "C'est parti !" });
    expect(start).toBeDisabled();
    expect(screen.getByText('Choisis au moins une table.')).toBeInTheDocument();

    fireEvent.click(table(7));
    fireEvent.click(table(6));
    setSeconds('15');
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(start);

    expect(await screen.findByText('Question 1 sur 5')).toBeInTheDocument();
    expect(screen.getByText('Tables de 6 et 7')).toBeInTheDocument();
    expect(mocks.fetchQuestion.mock.calls[0][1]).toEqual({ kind: 'timesTables', tables: [6, 7] });
    for (let index = 1; index <= 5; index++) {
      await answer(index * 2);
      fireEvent.click(
        screen.getByRole('button', {
          name: index === 5 ? 'Voir mon résultat' : 'Question suivante',
        })
      );
    }

    fireEvent.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(await screen.findByText(/^1[45]s$/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Arrêter la série' }));
    expect(await screen.findByRole('button', { name: 'Table de 6' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(table(8)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByLabelText('Secondes par question')).toHaveValue(15);
  });

  it('lets the times tables retry when they fail to load', async () => {
    mocks.fetchTimesTables.mockRejectedValueOnce(new Error('network'));
    renderPage('multiplication_tables');
    fireEvent.click(await screen.findByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('button', { name: 'Table de 6' })).toBeInTheDocument();
  });

  it('redirects when times tables report an expired subscription', async () => {
    mocks.fetchTimesTables.mockRejectedValue(new ApiError(403, 'expired', 'SUBSCRIPTION_REQUIRED'));
    renderPage('multiplication_tables');
    expect(await screen.findByText('Subscription page')).toBeInTheDocument();
  });

  it('leaves a timeout out of the score', { timeout: 15000 }, async () => {
    renderPage();
    await screen.findByLabelText('Secondes par question');
    setSeconds('2');
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: "C'est parti !" }));

    for (const value of [2, 4, 6, 8]) {
      await answer(value);
      fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
    }
    expect(await screen.findByText('Temps écoulé !', {}, { timeout: 3500 })).toBeInTheDocument();
    await clickWhenEnabled('Voir mon résultat');

    expect(screen.getByLabelText('4 bonnes réponses sur 4')).toBeInTheDocument();
    expect(screen.getByText('1 calcul à revoir')).toBeInTheDocument();
    expect(screen.getAllByLabelText('À revoir')).toHaveLength(1);
  });

  it.each([
    ['1', '2'],
    ['100', '99'],
    ['', '12'],
  ])('clamps the typed time limit %j to %s', async (typed, expected) => {
    renderPage();

    await screen.findByLabelText('Secondes par question');
    const field = screen.getByLabelText('Secondes par question');
    fireEvent.change(field, { target: { value: typed } });
    fireEvent.blur(field);

    expect(field).toHaveValue(Number(expected));
  });

  it('keeps a partial entry unclamped while typing', async () => {
    renderPage();

    await screen.findByLabelText('Secondes par question');
    const field = screen.getByLabelText('Secondes par question');
    fireEvent.change(field, { target: { value: '1' } });
    expect(field).toHaveValue(1);
    fireEvent.change(field, { target: { value: '12' } });
    fireEvent.blur(field);
    expect(field).toHaveValue(12);
  });

  it('commits the typed time limit on Enter', async () => {
    renderPage();

    await screen.findByLabelText('Secondes par question');
    const field = screen.getByLabelText('Secondes par question');
    fireEvent.change(field, { target: { value: '1' } });
    fireEvent.keyDown(field, { key: 'Enter' });

    expect(field).toHaveValue(2);
  });

  it('remembers the chosen limit when it is turned off and back on', async () => {
    renderPage();
    await screen.findByLabelText('Secondes par question');
    fireEvent.click(screen.getByRole('button', { name: 'Limité' }));
    fireEvent.change(screen.getByLabelText('Secondes par question'), { target: { value: '5' } });
    fireEvent.blur(screen.getByLabelText('Secondes par question'));

    fireEvent.click(screen.getByRole('button', { name: 'Sans limite' }));
    expect(screen.queryByLabelText('Secondes par question')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Limité' }));

    expect(screen.getByLabelText('Secondes par question')).toHaveValue(5);
  });

  it.each([
    ['handwriting', '4', true],
    ['handwriting', '5', false],
    ['keypad', '2', false],
  ])('with %s input and a limit of %s, the hint shows: %s', async (inputMode, seconds, shown) => {
    localStorage.setItem(ANSWER_INPUT_MODE_STORAGE_KEY, inputMode);
    renderPage();
    await screen.findByLabelText('Secondes par question');
    fireEvent.click(screen.getByRole('button', { name: 'Limité' }));
    fireEvent.change(screen.getByLabelText('Secondes par question'), {
      target: { value: seconds },
    });
    fireEvent.blur(screen.getByLabelText('Secondes par question'));

    expect(screen.queryAllByText(/En écriture manuscrite/)).toHaveLength(shown ? 1 : 0);
  });
});
