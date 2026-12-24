import React from 'react';
import { QuestionPrompt } from '../components/QuestionPrompt/QuestionPrompt';
import type { Notion } from '../lib/notions';
import { isMethodNotion, type LessonContentProps } from './registry';
import { lessonScenes } from './lessonScenes';
import { MethodLesson } from './MethodLesson';
import { METHODS, type Method } from './methods';
import { useLessonTexts } from './texts';
import { TrickSteps } from './TrickSteps';

const distinctCases = ({ examples, explain }: Method) => {
  const seen = new Set<string>();
  return examples
    .map((prompt) => ({ prompt, steps: explain(prompt) }))
    .filter(({ steps }) => {
      const sentences = steps.map(({ say }) => say).join();
      const isNew = !seen.has(sentences);
      seen.add(sentences);
      return isNew;
    });
};

const Explanation: React.FC<{ notion: Notion; why: string; method: Method }> = ({
  notion,
  why,
  method,
}) => (
  <div className="space-y-4 text-slate-600 leading-relaxed">
    <p>{why}</p>
    {distinctCases(method).map(({ prompt, steps }, index) => (
      <div key={index} className="space-y-3 rounded-2xl bg-canvas p-4">
        <QuestionPrompt notion={notion} prompt={prompt} className="text-center text-3xl" />
        <TrickSteps steps={steps} />
      </div>
    ))}
  </div>
);

export const WrittenLesson: React.FC<LessonContentProps> = (props) => {
  const texts = useLessonTexts();
  const { notion } = props;
  if (!isMethodNotion(notion)) return null;
  const method = METHODS[notion];
  return (
    <MethodLesson
      {...props}
      explanation={<Explanation notion={notion} why={texts.why[notion]} method={method} />}
      scenes={lessonScenes(notion, method, texts)}
      explainTrick={method.explain}
    />
  );
};
