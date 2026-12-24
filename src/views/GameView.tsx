import React from 'react';
import { GameClient } from '../services/GameClient';
import type { Answer, Game, Player, Question } from '../types';
import { resolveQuestionCategoryLabel } from '../lib/labels';
import { QuestionPrompt } from '../components/QuestionPrompt/QuestionPrompt';
import { AnswerInput } from '../components/AnswerInput';
import { computeFeedback } from '../lib/feedback';
import { findPlayerAnswer, isSixSeven } from '../lib/playerAnswer';
import { Mascot } from '../components/Mascot';
import { CorrectionCard } from '../components/GameFeedback/CorrectionCard';
import { AnswerFeedbackPop } from '../components/GameFeedback/AnswerFeedbackPop';
import { AnimatedScore } from '../components/GameFeedback/AnimatedScore';
import { GameTip } from '../components/GameTip';
import { useTranslation } from 'react-i18next';
import { useAnswerSound } from '../hooks/useAnswerSound';
import { useCountdown } from '../hooks/useCountdown';
import { CountdownBadge } from '../components/CountdownBadge';
import { SoundToggle } from '../components/SoundToggle';
import { cn } from '../lib/utils';

interface GameViewProps {
  client: GameClient;
  game: Game;
  currentPlayerId: string | null;
}

const shouldUpdateDisplayedQuestionIndex = (
  currentIndex: number,
  displayedIndex: number
): { shouldUpdate: boolean; isQuestionSkipped: boolean } => {
  const expectedNextIndex = displayedIndex + 1;
  const isNextQuestion = currentIndex === expectedNextIndex;
  const isQuestionSkipped = currentIndex > displayedIndex && currentIndex !== expectedNextIndex;

  return {
    shouldUpdate: isNextQuestion || isQuestionSkipped,
    isQuestionSkipped,
  };
};

const logQuestionSkipWarning = (fromIndex: number, toIndex: number) => {
  console.warn(
    `Saut de question détecté: ${fromIndex} -> ${toIndex}. Affichage de la question ${toIndex}`
  );
};

const truncateName = (name: string) => (name.length > 20 ? name.substring(0, 20) + '...' : name);

const ScoreBoard: React.FC<{ players: Player[]; currentPlayerId: string | null }> = ({
  players,
  currentPlayerId,
}) => {
  const { t } = useTranslation();
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="w-full space-y-1 rounded-2xl border-2 border-slate-100 bg-white p-2 shadow-lg">
      {sortedPlayers.map((player) => {
        const isMe = player.id === currentPlayerId;
        const displayName = player.is_connected
          ? truncateName(player.name)
          : t('game.disconnectedName', { name: truncateName(player.name) });
        return (
          <div
            key={player.id}
            className={`flex items-center gap-2 text-sm rounded-xl px-3 py-1.5 ${
              !player.is_connected
                ? 'text-slate-400'
                : isMe
                  ? 'bg-primary/10 text-primary font-bold'
                  : 'text-slate-500'
            }`}
          >
            <span className="w-28 shrink-0 truncate font-bold">{displayName}</span>
            <div className="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${isMe ? 'bg-primary' : 'bg-slate-400'}`}
                style={{ width: `${Math.min((player.score / 1000) * 100, 100)}%` }}
              />
            </div>
            <AnimatedScore score={player.score} />
          </div>
        );
      })}
    </div>
  );
};

const IntermissionCard: React.FC<{
  game: Game;
  playerId: string | null;
  questionIndex: number;
  countdown: number;
}> = ({ game, playerId, questionIndex, countdown }) => {
  const { t } = useTranslation();
  if (playerId && computeFeedback(game, playerId, questionIndex)) {
    return (
      <>
        <CorrectionCard
          game={game}
          playerId={playerId}
          questionIndex={questionIndex}
          countdown={countdown}
        />
        <GameTip />
      </>
    );
  }

  return (
    <>
      <div className="text-9xl font-black text-primary animate-pulse">{countdown}</div>
      <div className="text-2xl font-bold text-slate-600">{t('game.getReady')}</div>
      <GameTip />
    </>
  );
};

const QuestionCard: React.FC<{
  question: Question;
  remainingSeconds: number | null;
  myAnswer: Answer | null;
  onSubmit: (value: number) => void;
}> = ({ question, remainingSeconds, myAnswer, onSubmit }) => {
  const { t } = useTranslation();
  const timeLeftRatio =
    remainingSeconds === null ? null : remainingSeconds / question.time_limit_seconds;

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="uppercase tracking-wider font-semibold text-slate-400">
            {resolveQuestionCategoryLabel(question.category, t)}
          </span>
          {remainingSeconds !== null && (
            <CountdownBadge remainingSeconds={remainingSeconds} ticking={myAnswer === null} />
          )}
        </div>
        {timeLeftRatio !== null && (
          <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-1000 ease-linear',
                remainingSeconds !== null && remainingSeconds <= 3 ? 'bg-red-500' : 'bg-secondary'
              )}
              style={{ width: `${Math.min(timeLeftRatio, 1) * 100}%` }}
            />
          </div>
        )}
      </div>

      <QuestionPrompt
        notion={question.notion}
        prompt={question.prompt}
        className="text-[clamp(2.25rem,12vw,3.75rem)]"
      />

      {myAnswer ? (
        <div className="space-y-2">
          {isSixSeven(myAnswer) && (
            <Mascot pose="sixseven" size={96} title={t('game.sixSeven')} className="mx-auto" />
          )}
          <AnswerFeedbackPop
            key={question.id}
            isCorrect={myAnswer.is_correct}
            pointsEarned={myAnswer.points_earned}
          />
          <div className="text-sm font-semibold text-slate-400">{t('game.waiting')}</div>
        </div>
      ) : (
        <AnswerInput onSubmit={onSubmit} disabled={false} />
      )}
    </>
  );
};

export const GameView: React.FC<GameViewProps> = ({ client, game, currentPlayerId }) => {
  const { t } = useTranslation();
  const [questionCountdown, setQuestionCountdown] = React.useState<number | null>(null);
  const [displayedQuestionIndex, setDisplayedQuestionIndex] = React.useState<number>(
    game.current_question_index
  );

  React.useEffect(() => {
    const { shouldUpdate, isQuestionSkipped } = shouldUpdateDisplayedQuestionIndex(
      game.current_question_index,
      displayedQuestionIndex
    );

    if (shouldUpdate) {
      if (isQuestionSkipped) {
        logQuestionSkipWarning(displayedQuestionIndex, game.current_question_index);
      }
      setDisplayedQuestionIndex(game.current_question_index);
    }
  }, [game.current_question_index, displayedQuestionIndex]);

  const currentQuestion = game.questions[displayedQuestionIndex];
  const myCurrentAnswer = currentQuestion
    ? findPlayerAnswer(game, currentPlayerId, currentQuestion.id)
    : null;
  const hasAnswered = myCurrentAnswer !== null;
  useAnswerSound(myCurrentAnswer);

  React.useEffect(() => {
    client.setQuestionCountdownCallback((seconds: number) => {
      if (seconds === 0) {
        setQuestionCountdown(null);
      } else {
        setQuestionCountdown(seconds);
      }
    });

    return () => {
      client.setQuestionCountdownCallback(null);
    };
  }, [client]);

  const remainingSeconds = useCountdown(
    questionCountdown === null && currentQuestion ? currentQuestion.time_limit_seconds : null,
    game.start_time_current_question
  );

  if (!currentQuestion) return <div>{t('common.loading')}</div>;

  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm p-4 shadow-sm">
        <div className="max-w-lg mx-auto w-full space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-slate-500">
              {t('game.question', {
                current: displayedQuestionIndex + 1,
                total: game.questions.length,
              })}
            </div>
            <SoundToggle className="-my-1 h-9 w-9 border border-slate-200 bg-white" />
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{
                width: `${((displayedQuestionIndex + 1) / game.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start sm:justify-center p-4 max-w-lg mx-auto w-full space-y-4 sm:space-y-6">
        <div className="bg-white p-5 sm:p-10 rounded-3xl shadow-xl border-2 border-slate-100 w-full text-center space-y-6">
          {questionCountdown !== null ? (
            <IntermissionCard
              game={game}
              playerId={currentPlayerId}
              questionIndex={displayedQuestionIndex}
              countdown={questionCountdown}
            />
          ) : (
            <QuestionCard
              question={currentQuestion}
              remainingSeconds={remainingSeconds}
              myAnswer={myCurrentAnswer}
              onSubmit={(value) => {
                if (hasAnswered) return;
                client.submitAnswer(value);
              }}
            />
          )}
        </div>

        <ScoreBoard players={game.players} currentPlayerId={currentPlayerId} />
      </div>
    </div>
  );
};
