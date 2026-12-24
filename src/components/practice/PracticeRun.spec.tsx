import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import confetti from 'canvas-confetti';
import { MemoryRouter } from 'react-router-dom';
import { PracticeRun } from './PracticeRun';
import {
  startSeries,
  type PendingAnswer,
  type PracticeSeries,
  type SeriesLength,
} from '../../lib/practice';

interface QuestionState {
  data: { notion: string; prompt: string; answer: number; timeLimitSeconds?: number } | undefined;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

const questionState: QuestionState = {
  data: { notion: 'multiplication_tables', prompt: '6 x 3', answer: 18 },
  isError: false,
  error: null,
  refetch: vi.fn(),
};

vi.mock('../../hooks/usePractice', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/usePractice')>()),
  usePracticeQuestion: () => questionState,
}));

vi.mock('canvas-confetti', () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }));

vi.mock('../../contexts/useAuth', () => ({
  useAuth: () => ({ isAuthenticated: false, isLoading: false }),
}));

const buildSeries = (pending: PendingAnswer | null = null, answered = 0): PracticeSeries => ({
  ...startSeries({ kind: 'level', level: 'CE2' }, 5 as SeriesLength, 1),
  outcomes: Array.from({ length: answered }, () => 'correct' as const),
  pending,
});

describe('PracticeRun time limit', () => {
  const onNext = vi.fn();
  const onAnswer = vi.fn();

  const runElement = (series: PracticeSeries) => (
    <MemoryRouter>
      <PracticeRun
        series={series}
        onAnswer={onAnswer}
        onNext={onNext}
        onQuit={vi.fn()}
        onIconUnlocked={vi.fn()}
      />
    </MemoryRouter>
  );

  const renderRun = (series: PracticeSeries) => render(runElement(series));

  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  beforeEach(() => {
    vi.useFakeTimers();
    onNext.mockClear();
    questionState.data = {
      notion: 'multiplication_tables',
      prompt: '6 x 3',
      answer: 18,
      timeLimitSeconds: 2,
    };
    questionState.isError = false;
    questionState.error = null;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not show a clock without a time limit', () => {
    questionState.data = { notion: 'multiplication_tables', prompt: '6 x 3', answer: 18 };
    renderRun(buildSeries());
    advance(5000);
    expect(screen.queryByText(/^\d+s$/)).not.toBeInTheDocument();
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();
  });

  it('says when time is up, then lets the child think and answer', () => {
    renderRun(buildSeries());
    advance(1900);
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();
    advance(60_000);
    expect(screen.getByText('Temps écoulé !')).toBeInTheDocument();
    expect(screen.queryByTestId('practice-correction')).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('?'), { target: { value: '18' } });
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(onAnswer).toHaveBeenCalledWith(18, 18);
  });

  it('does not run the clock while the question loads', () => {
    questionState.data = undefined;
    const series = buildSeries();
    const { rerender } = renderRun(series);
    advance(5000);
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();

    questionState.data = {
      notion: 'multiplication_tables',
      prompt: '6 x 3',
      answer: 18,
      timeLimitSeconds: 2,
    };
    rerender(runElement(series));
    advance(1900);
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();
    advance(350);
    expect(screen.getByText('Temps écoulé !')).toBeInTheDocument();
  });

  it('does not run the clock on a failed question', () => {
    questionState.data = undefined;
    questionState.isError = true;
    questionState.error = new Error('boom');
    renderRun(buildSeries());
    advance(5000);
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();
  });

  it('stops the clock once answered', () => {
    renderRun(buildSeries({ kind: 'answered', given: 18, outcome: 'correct' }));
    advance(5000);
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();
  });

  it('restarts the clock on the next question', () => {
    const { rerender } = renderRun(buildSeries());
    advance(1500);
    rerender(runElement(buildSeries(null, 1)));
    advance(1500);
    expect(screen.queryByText('Temps écoulé !')).not.toBeInTheDocument();
  });

  it('clears the confetti when leaving the cheer', () => {
    vi.mocked(confetti.reset).mockClear();
    const { rerender } = renderRun(
      buildSeries({ kind: 'answered', given: 18, outcome: 'correct' })
    );
    expect(confetti.reset).not.toHaveBeenCalled();
    rerender(runElement(buildSeries(null, 1)));
    expect(confetti.reset).toHaveBeenCalledTimes(1);
  });

  it('shows the correction when time is up', () => {
    renderRun(buildSeries({ kind: 'timedOut' }));
    expect(screen.getByText('Temps écoulé !')).toBeInTheDocument();
    expect(screen.getByTestId('practice-correction')).toHaveTextContent('18');
    expect(screen.queryByText('Ta réponse')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('shows the clock when a limit is set', () => {
    renderRun(buildSeries());
    expect(screen.getByText(/^\d+s$/)).toBeInTheDocument();
  });

  it('locks the next button briefly after a timeout', () => {
    renderRun(buildSeries({ kind: 'timedOut' }));
    const next = screen.getByRole('button', { name: 'Question suivante' });
    expect(next).toBeDisabled();
    expect(next).not.toHaveFocus();
    fireEvent.click(next);
    advance(799);
    expect(onNext).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Question suivante' })).toBeDisabled();

    advance(1);
    const unlocked = screen.getByRole('button', { name: 'Question suivante' });
    expect(unlocked).toBeEnabled();
    expect(unlocked).toHaveFocus();
    fireEvent.click(unlocked);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('enables the next button immediately after a wrong answer', () => {
    renderRun(buildSeries({ kind: 'answered', given: 5, outcome: 'incorrect' }));
    const next = screen.getByRole('button', { name: 'Question suivante' });
    expect(next).toBeEnabled();
    expect(next).toHaveFocus();
  });
});
