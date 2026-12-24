import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '../i18n';
import { LOCALES } from '../i18n/locale';
import { formatInteger } from '../lib/mathFormat';
import { NOTIONS } from '../lib/notions';
import { renderWithQueryClient } from '../test-utils';
import type { QuestionPrompt } from '../types';
import { lessonScenes } from './lessonScenes';
import { METHODS } from './methods';
import samples from './methods.samples.json';
import { isMethodNotion } from './registry';
import { LESSON_TEXTS } from './texts';
import { TrickSteps } from './TrickSteps';
import { WrittenLesson } from './WrittenLesson';

vi.mock('../hooks/useLessons', () => ({
  useMasteries: () => ({}),
  useNotionMedal: () => () => ({ due: false }),
}));

const METHOD_NOTIONS = NOTIONS.filter(isMethodNotion);

interface Sample {
  notion: string;
  prompt: QuestionPrompt;
  answer: number;
}

const evaluate = (source: string): number => {
  const tokens = source.match(/\d+|[-+*/()]/g) ?? [];
  const factor = (): number => {
    const token = tokens.shift();
    if (token === '-') return -factor();
    if (token !== '(') return Number(token);
    const inside = total();
    tokens.shift();
    return inside;
  };
  const product = (): number => {
    let value = factor();
    while (tokens[0] === '*' || tokens[0] === '/') {
      value = tokens.shift() === '*' ? value * factor() : value / factor();
    }
    return value;
  };
  const total = (): number => {
    let value = product();
    while (tokens[0] === '+' || tokens[0] === '-') {
      value = tokens.shift() === '+' ? value + product() : value - product();
    }
    return value;
  };
  return total();
};

const sidesOf = (math: string, unknown: number): number[] =>
  math
    .replace(/\s/g, '')
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/(\d)x/g, '$1*x')
    .replace(/[x?]/g, `(${unknown})`)
    .split('=')
    .map(evaluate);

afterEach(async () => {
  await act(async () => {
    await i18n.changeLanguage('fr');
  });
});

describe('METHODS', () => {
  it('is checked against questions of the back for every notion', () => {
    const sampled = new Set((samples as Sample[]).map(({ notion }) => notion));
    expect(METHOD_NOTIONS.filter((notion) => !sampled.has(notion))).toEqual([]);
  });

  it.each(METHOD_NOTIONS)('explains %s with true equalities, up to the answer', (notion) => {
    for (const sample of (samples as Sample[]).filter((candidate) => candidate.notion === notion)) {
      const steps = METHODS[notion].explain(sample.prompt);
      const context = JSON.stringify({ sample, steps });
      expect(steps.length, context).toBeGreaterThan(0);
      for (const { math } of steps) {
        const [left, ...others] = sidesOf(math, sample.answer);
        expect(others.length, context).toBeGreaterThan(0);
        for (const other of others) expect(other, context).toBe(left);
      }
      const numbers = steps[steps.length - 1].math.replace(/[^\d−\s()]/g, '|');
      expect(numbers, context).toContain(formatInteger(sample.answer));
    }
  });

  it.each(METHOD_NOTIONS)('has examples and pictures for %s', (notion) => {
    const { examples, explain } = METHODS[notion];
    for (const prompt of examples) expect(explain(prompt).length).toBeGreaterThan(0);
    for (const { picture, caption } of lessonScenes(notion, METHODS[notion], LESSON_TEXTS.fr)) {
      expect(caption).not.toBe('');
      const { container, unmount } = render(<>{picture}</>);
      expect(container.innerHTML).not.toMatch(/NaN|undefined/);
      unmount();
    }
  });
});

describe('lesson texts', () => {
  it.each(LOCALES)('has no empty text in %s', (locale) => {
    const { say, why } = LESSON_TEXTS[locale];
    expect([...Object.values(say), ...Object.values(why)].filter((text) => !text.trim())).toEqual(
      []
    );
  });

  it('follows the language of the interface', async () => {
    await act(async () => {
      await i18n.changeLanguage('en');
    });
    render(<TrickSteps steps={[{ say: 'half', math: '8 ÷ 2 = 4' }]} />);
    expect(screen.getByText('Take half.')).toBeInTheDocument();
  });
});

describe('WrittenLesson', () => {
  it('shows the reason, then one worked example per way of doing it', () => {
    renderWithQueryClient(
      <WrittenLesson
        notion="subtraction_bridging_ten"
        levels={['CE1']}
        level="CE1"
        onLevelChange={vi.fn()}
      />
    );
    expect(screen.getByText(LESSON_TEXTS.fr.why.subtraction_bridging_ten)).toBeInTheDocument();
    expect(screen.getByText('52 − 2 = 50')).toBeInTheDocument();
    expect(screen.getByText('50 − 5 = 45')).toBeInTheDocument();
    expect(screen.getByText('10 − 6 = 4')).toBeInTheDocument();
  });
});
