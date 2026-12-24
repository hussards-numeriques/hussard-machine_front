import { QuestionPrompt } from '../components/QuestionPrompt/QuestionPrompt';
import type { Notion } from '../lib/notions';
import type { VideoScene } from './LessonVideo';
import type { Method } from './methods';
import { StepBoard } from './StepBoard';
import type { LessonTexts } from './texts/fr';

const SCENE_SECONDS = 5;

export const lessonScenes = (
  notion: Notion,
  { examples, explain }: Method,
  { say }: LessonTexts
): VideoScene[] =>
  examples.flatMap((prompt) => {
    const steps = explain(prompt);
    return [
      {
        caption: say.think,
        seconds: SCENE_SECONDS,
        picture: (
          <QuestionPrompt notion={notion} prompt={prompt} className="text-4xl animate-pop-in" />
        ),
      },
      ...steps.map((step, index) => ({
        caption: say[step.say],
        seconds: SCENE_SECONDS,
        picture: <StepBoard notion={notion} prompt={prompt} steps={steps.slice(0, index + 1)} />,
      })),
    ];
  });
