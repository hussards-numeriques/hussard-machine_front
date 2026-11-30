import React from 'react';
import { useTranslation } from 'react-i18next';
import confetti from 'canvas-confetti';
import { useNavigate } from 'react-router-dom';
import type { Game, Player } from '../types';
import { Button } from '../components/Button';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { UiIcon } from '../components/UiIcon';
import { PlayerStreak } from '../components/PlayerStreak';
import { PlayerTitle } from '../components/PlayerTitle';
import { AnswerDots } from '../components/AnswerDots';
import { getPlayerAnswerResults } from '../lib/answerDots';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/useAuth';
import { TitleUnlockToast } from '../components/quests/TitleUnlockToast';
import type { MyTitle } from '../services/quests';
import { useGameConfig } from '../hooks/useGameConfig';
import { EndGameXpProgress } from '../components/grade/EndGameXpProgress';
import type { XpProgress } from '../hooks/useXpProgress';
import { useSound } from '../hooks/useSound';

interface PodiumViewProps {
  game: Game;
  currentPlayerId: string | null;
  playerName: string;
  newTitles?: MyTitle[];
  xpProgress?: XpProgress | null;
}

const PODIUM_STEP_STYLES = {
  1: {
    block: 'h-40 from-amber-300 to-amber-400 border-amber-200 text-amber-900 text-5xl',
    name: 'text-amber-600 text-lg',
    score: 'text-amber-600',
  },
  2: {
    block: 'h-28 from-slate-200 to-slate-300 border-slate-100 text-slate-600 text-3xl',
    name: 'text-slate-600',
    score: 'text-slate-500',
  },
  3: {
    block: 'h-20 from-orange-300 to-orange-400 border-orange-200 text-orange-900 text-3xl',
    name: 'text-slate-600',
    score: 'text-slate-500',
  },
} as const;

const PodiumStep: React.FC<{ player: Player; rank: 1 | 2 | 3 }> = ({ player, rank }) => {
  const { t } = useTranslation();
  const styles = PODIUM_STEP_STYLES[rank];
  return (
    <div className="flex flex-col items-center gap-2 w-1/3 min-w-0">
      <span className={cn('w-full truncate text-center font-extrabold', styles.name)}>
        {rank === 1 && <UiIcon name="trophy" className="mr-1" />}
        {player.name}
      </span>
      <div
        className={cn(
          'w-full rounded-t-2xl border-t-4 bg-gradient-to-b pt-2 text-center font-black shadow-lg',
          styles.block
        )}
      >
        {rank}
      </div>
      <div className={cn('font-black tabular-nums', styles.score)}>
        {t('game.points', { score: player.score })}
      </div>
    </div>
  );
};

export const PodiumView: React.FC<PodiumViewProps> = ({
  game,
  currentPlayerId,
  playerName,
  newTitles = [],
  xpProgress = null,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const play = useSound();
  const { data: config } = useGameConfig();
  const { isAuthenticated, client: authClient } = useAuth();
  const sortedPlayers = [...game.players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];
  const currentPlayer = game.players.find((p) => p.id === currentPlayerId);
  const isOnPodium = sortedPlayers.slice(0, 3).some((p) => p.id === currentPlayerId);

  const handleReplay = () => {
    const token = isAuthenticated ? authClient.getAccessToken() : null;
    navigate('/game', { state: { playerName, token } });
  };

  React.useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  }, []);

  React.useEffect(() => {
    play(isOnPodium ? 'victory' : 'finish');
  }, [play, isOnPodium]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 py-8 space-y-8 text-slate-900">
      <TitleUnlockToast titles={newTitles} />
      <h1 className="text-4xl font-black text-center text-primary-dark">{t('podium.title')}</h1>

      <div className="flex items-end justify-center gap-3 w-full max-w-md">
        {sortedPlayers[1] && <PodiumStep player={sortedPlayers[1]} rank={2} />}
        {winner && <PodiumStep player={winner} rank={1} />}
        {sortedPlayers[2] && <PodiumStep player={sortedPlayers[2]} rank={3} />}
      </div>

      {xpProgress && config && (
        <EndGameXpProgress progress={xpProgress} config={config} level={currentPlayer?.level} />
      )}

      <div className="flex gap-4">
        <Button variant="secondary" onClick={() => navigate('/')}>
          {t('common.backHome')}
        </Button>
        <Button onClick={handleReplay}>{t('podium.replay')}</Button>
      </div>

      <div className="w-full max-w-md bg-white p-6 rounded-3xl shadow-lg border-2 border-slate-100">
        <h3 className="text-xl font-bold text-slate-700 mb-4">{t('podium.fullRanking')}</h3>
        {sortedPlayers.map((p, i) => {
          const scoreLabel = t('game.points', { score: p.score });
          return (
            <div
              key={p.id}
              className={cn(
                'flex items-center justify-between py-3 px-4 rounded-2xl mb-2',
                p.id === currentPlayerId ? 'bg-primary/10 text-primary font-bold' : 'bg-slate-50'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 shrink-0 font-black tabular-nums">{i + 1}.</span>
                <PlayerAvatar
                  name={p.name}
                  grade={p.grade}
                  level={p.level}
                  isBot={p.is_bot}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold truncate">{p.name}</span>
                    <PlayerStreak count={p.daily_streak} size={16} />
                  </div>
                  <PlayerTitle title={p.title} />
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0 gap-1 font-bold tabular-nums">
                <span>{scoreLabel}</span>
                <AnswerDots
                  results={getPlayerAnswerResults(game, p.id)}
                  maxWidthCh={scoreLabel.length}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
