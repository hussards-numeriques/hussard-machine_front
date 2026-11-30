import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GameClient } from '../services/GameClient';
import type { Game } from '../types';
import { Button } from '../components/Button';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { PlayerStreak } from '../components/PlayerStreak';
import { PlayerTitle } from '../components/PlayerTitle';
import { LaunchCountdownOverlay } from '../components/LaunchCountdownOverlay';
import { cn } from '../lib/utils';
import { useResolvedAnswerInputMode } from '../hooks/useAnswerInputMode';
import { digitRecognitionPort } from '../services/digit-recognition';
import { SoundToggle } from '../components/SoundToggle';

interface LobbyViewProps {
  client: GameClient;
  game: Game;
  currentPlayerId: string | null;
  onLeave: () => void;
}

const BOT_DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;

export const LobbyView: React.FC<LobbyViewProps> = ({ client, game, currentPlayerId, onLeave }) => {
  const { t } = useTranslation();
  const currentPlayer = game.players.find((p) => p.id === currentPlayerId);
  const isReady = currentPlayer?.is_ready;
  const isHost =
    !game.is_quick_game &&
    game.state === 'WAITING' &&
    game.host_player_id !== null &&
    currentPlayerId === game.host_player_id;
  const isFull = game.players.length >= game.max_players;
  const isLaunching = game.state === 'COUNTDOWN';
  const [launchSeconds, setLaunchSeconds] = useState<number | null>(null);
  const inputMode = useResolvedAnswerInputMode();

  useEffect(() => {
    if (inputMode === 'handwriting') digitRecognitionPort.preload().catch(() => {});
  }, [inputMode]);

  useEffect(() => {
    client.setLaunchCountdownCallback(setLaunchSeconds);
    return () => client.setLaunchCountdownCallback(null);
  }, [client]);

  const handleReady = () => {
    client.setReady(!isReady);
  };

  const handleStart = () => {
    client.startGame();
  };

  const canStart = game.players.length >= 1 && game.players.every((p) => p.is_ready);

  return (
    <div className="flex flex-col items-center min-h-screen p-4 pb-36 space-y-6 max-w-2xl mx-auto w-full">
      <SoundToggle className="fixed top-4 right-4 z-40 h-11 w-11 bg-white/90 backdrop-blur shadow border border-slate-200" />
      <div className="text-center space-y-2 mt-8">
        {game.is_quick_game ? (
          <h2 className="text-3xl font-black text-primary-dark">{t('home.rankedGame')}</h2>
        ) : (
          <>
            <h2 className="text-lg font-extrabold text-slate-500">{t('home.inviteCode')}</h2>
            <div className="text-6xl font-black text-primary tracking-widest font-mono bg-white pl-10 pr-8 py-4 rounded-3xl shadow-lg border-2 border-dashed border-primary-light">
              {game.id}
            </div>
          </>
        )}
      </div>

      {isHost && (
        <div className="w-full bg-white p-6 rounded-3xl shadow-lg border-2 border-slate-100 space-y-4">
          <h3 className="text-lg font-bold text-slate-700">
            {t('lobby.seats', { current: game.players.length, max: game.max_players })}
          </h3>
          <div className="flex gap-2 flex-wrap">
            {BOT_DIFFICULTIES.map((value) => (
              <Button
                key={value}
                variant="secondary"
                size="sm"
                disabled={isFull}
                onClick={() => client.addBot(value)}
              >
                {t(`lobby.botDifficulty.${value}`)}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="w-full bg-white p-6 rounded-3xl shadow-lg border-2 border-slate-100">
        <h3 className="text-xl font-bold text-slate-700 mb-6">
          {t('lobby.players', { count: game.players.length })}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {game.players.map((player) => (
            <div
              key={player.id}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                !player.is_connected
                  ? 'border-slate-100 bg-slate-50 opacity-50'
                  : player.is_ready
                    ? 'border-emerald-200 bg-emerald-50'
                    : 'border-slate-100 bg-slate-50'
              )}
            >
              <PlayerAvatar
                name={player.name}
                grade={player.grade}
                level={player.level}
                isBot={player.is_bot}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 truncate">{player.name}</span>
                  <PlayerStreak count={player.daily_streak} />
                </div>
                <PlayerTitle title={player.title} />
                {(!player.is_connected || player.is_bot) && (
                  <div className="text-xs text-slate-500">
                    {!player.is_connected ? t('lobby.disconnected') : t('lobby.robot')}
                  </div>
                )}
              </div>
              {player.is_connected && player.is_ready && (
                <div className="text-emerald-500">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              )}
              {isHost && player.id !== currentPlayerId && (
                <button
                  type="button"
                  aria-label={t('lobby.kick', { name: player.name })}
                  onClick={() => client.removePlayer(player.id)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-bold text-rose-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {isLaunching ? (
        <LaunchCountdownOverlay seconds={launchSeconds} players={game.players} />
      ) : (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center gap-3 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-4 pb-6 pt-12 [&>*]:pointer-events-auto">
          {!isReady && (
            <Button size="lg" variant="secondary" onClick={onLeave} className="px-5 shadow-lg">
              {t('lobby.leave')}
            </Button>
          )}

          <Button
            size="lg"
            variant={isReady ? 'secondary' : 'primary'}
            onClick={handleReady}
            className="w-full max-w-xs shadow-lg"
          >
            {isReady ? t('lobby.notReady') : t('lobby.ready')}
          </Button>

          {canStart && !game.is_quick_game && (
            <Button
              size="lg"
              variant="success"
              onClick={handleStart}
              className="w-full max-w-xs shadow-lg"
            >
              {t('lobby.start')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
