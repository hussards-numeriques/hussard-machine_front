import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PracticePage } from './PracticePage';
import { renderWithQueryClient } from '../test-utils';
import { ApiError } from '../services/http';
import type { PracticeQuestion } from '../services/practice';

const mocks = vi.hoisted(() => ({
  active: true,
  fetchQuestion: vi.fn(),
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
  fetchPracticeQuestion: mocks.fetchQuestion,
}));

const doubleOf = (value: number): PracticeQuestion => ({
  notion: 'doubles',
  prompt: { type: 'double', value },
  answer: value * 2,
  timeLimitSeconds: 12,
});

const renderPage = () =>
  renderWithQueryClient(
    <MemoryRouter initialEntries={['/practice']}>
      <Routes>
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/subscription" element={<div>Subscription page</div>} />
      </Routes>
    </MemoryRouter>
  );

const start = () => {
  fireEvent.click(screen.getByRole('button', { name: '5' }));
  fireEvent.click(screen.getByRole('button', { name: "C'est parti !" }));
};

const answer = async (value: number) => {
  fireEvent.change(await screen.findByPlaceholderText('?'), { target: { value: String(value) } });
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
};

describe('PracticePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mocks.active = true;
    let value = 0;
    mocks.fetchQuestion.mockImplementation(async () => doubleOf(++value));
  });

  it('redirects a non-subscriber to the subscription page', () => {
    mocks.active = false;
    renderPage();
    expect(screen.getByText('Subscription page')).toBeInTheDocument();
  });

  it('redirects to the subscription page when the back says it expired', async () => {
    mocks.fetchQuestion.mockRejectedValue(new ApiError(403, 'expired', 'SUBSCRIPTION_REQUIRED'));
    renderPage();
    start();
    expect(await screen.findByText('Subscription page')).toBeInTheDocument();
  });

  it('only asks for a level, the player one first, and a number of questions', () => {
    renderPage();
    expect(screen.getByLabelText('Niveau')).toHaveValue('CM1');
    expect(screen.queryByText(/[Tt]ables/)).not.toBeInTheDocument();
    expect(screen.queryByText('Temps par question')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: "C'est parti !" })).toBeEnabled();
  });

  it('plays a series of the chosen level with the time of the game, and replays it', async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText('Niveau'), { target: { value: 'CE2' } });
    start();

    expect(await screen.findByText('Question 1 sur 5')).toBeInTheDocument();
    expect(await screen.findByText(/^1[12]s$/)).toBeInTheDocument();
    expect(mocks.fetchQuestion.mock.calls[0][1]).toEqual({ kind: 'level', level: 'CE2' });

    await answer(3);
    expect(screen.getByText('Pas tout à fait…')).toBeInTheDocument();
    expect(screen.getByTestId('practice-correction')).toHaveTextContent('2');
    fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
    for (const value of [4, 6, 8]) {
      await answer(value);
      fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
    }
    await answer(10);
    fireEvent.click(screen.getByRole('button', { name: 'Voir mon résultat' }));

    expect(screen.getByLabelText('4 bonnes réponses sur 5')).toHaveTextContent('4/5');
    expect(mocks.fetchQuestion).toHaveBeenCalledTimes(5);

    fireEvent.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(await screen.findByText('Question 1 sur 5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Arrêter la série' }));
    expect(screen.getByLabelText('Niveau')).toHaveValue('CE2');
  });

  it('never closes a question on time, and scores out of the whole series', async () => {
    let value = 0;
    mocks.fetchQuestion.mockImplementation(async () => ({
      ...doubleOf(++value),
      timeLimitSeconds: value === 1 ? 1 : 12,
    }));
    renderPage();
    start();

    expect(await screen.findByText('Temps écoulé !', {}, { timeout: 2500 })).toBeInTheDocument();
    expect(screen.getByText('Question 1 sur 5')).toBeInTheDocument();
    await answer(2);
    fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
    for (const given of [0, 0, 0]) {
      await answer(given);
      fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
    }
    await answer(0);
    fireEvent.click(screen.getByRole('button', { name: 'Voir mon résultat' }));
    expect(screen.getByLabelText('1 bonnes réponses sur 5')).toHaveTextContent('1/5');
  });

  it('offers a retry when a question fails to load', async () => {
    mocks.fetchQuestion.mockRejectedValueOnce(new Error('network'));
    renderPage();
    start();
    fireEvent.click(await screen.findByRole('button', { name: 'Réessayer' }));
    await waitFor(() => expect(screen.getByPlaceholderText('?')).toBeInTheDocument());
  });

  describe('icon unlock toast', () => {
    const unlockedIcon = {
      id: 'practice-bronze',
      rarity: 'BRONZE',
      url: 'http://localhost:8000/static/icons/practice-bronze.svg',
    };

    const startIconSeries = async () => {
      renderPage();
      fireEvent.click(screen.getByRole('button', { name: '5' }));
      fireEvent.click(screen.getByRole('button', { name: "C'est parti !" }));
      expect(await screen.findByText('Question 1 sur 5')).toBeInTheDocument();
    };

    it('shows the toast when a question carries an unlocked icon and keeps it on the next question', async () => {
      let value = 0;
      mocks.fetchQuestion.mockImplementation(async () => {
        value += 1;
        return value === 1 ? { ...doubleOf(value), unlockedIcon } : doubleOf(value);
      });
      await startIconSeries();

      expect(await screen.findByText('Icône Commun débloquée !')).toBeInTheDocument();
      expect(screen.getByText('Apprenti assidu')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Équiper cette icône' })).toHaveAttribute(
        'href',
        '/icons'
      );

      await answer(2);
      fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
      expect(await screen.findByText('Question 2 sur 5')).toBeInTheDocument();
      expect(screen.getAllByText('Icône Commun débloquée !')).toHaveLength(1);
    });

    it('shows no toast when no question carries an unlocked icon', async () => {
      await startIconSeries();
      expect(screen.queryByText(/débloquée/)).not.toBeInTheDocument();
    });
  });
});
