import React, { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../contexts/useGame';
import { GameState } from '../types';
import { LobbyView } from '../views/LobbyView';
import { GameView } from '../views/GameView';
import { PodiumView } from '../views/PodiumView';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { Mascot } from '../components/Mascot';
import { useTitleUnlocks } from '../hooks/useTitleUnlocks';
import { useXpProgress } from '../hooks/useXpProgress';

export const GamePage: React.FC = () => {
  const { t } = useTranslation();
  const { gameId } = useParams<{ gameId?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { client, game, error, resetGame } = useGame();
  const newTitles = useTitleUnlocks(game?.state ?? null, game?.id, game?.level);
  const xpProgress = useXpProgress(game?.state ?? null, game?.id);

  const locationState = (location.state ?? null) as {
    playerName?: string;
    token?: string | null;
  } | null;
  const playerName = locationState?.playerName ?? '';
  const token = locationState?.token ?? null;

  useEffect(() => {
    if (!playerName) {
      navigate('/', { replace: true });
      return;
    }
    resetGame();
    if (gameId) {
      client.connectToLobby({ gameId, playerName, token });
    } else {
      client.connectToQuickGame({ playerName, token });
    }
    return () => {
      client.disconnect();
    };
  }, [client, gameId, playerName, token, navigate, resetGame, location.key]);

  const handleBackHome = () => {
    resetGame();
    navigate('/', { replace: true });
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-8 text-center space-y-4">
          <h1 className="text-3xl font-black text-rose-600">{t('gamePage.oops')}</h1>
          <p className="text-slate-600">{error}</p>
          <Button onClick={handleBackHome}>{t('common.backHome')}</Button>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <Mascot pose="determine" size={96} className="motion-safe:animate-pulse" />
        <p className="text-slate-600 font-bold">{t('gamePage.connecting')}</p>
      </div>
    );
  }

  switch (game.state) {
    case GameState.WAITING:
    case GameState.COUNTDOWN:
      return (
        <LobbyView
          client={client}
          game={game}
          currentPlayerId={client.getPlayerId()}
          onLeave={handleBackHome}
        />
      );
    case GameState.IN_PROGRESS:
      return <GameView client={client} game={game} currentPlayerId={client.getPlayerId()} />;
    case GameState.FINISHED:
      return (
        <PodiumView
          game={game}
          currentPlayerId={client.getPlayerId()}
          playerName={playerName}
          newTitles={newTitles}
          xpProgress={xpProgress}
        />
      );
    default:
      return <div>{t('gamePage.unknownState', { state: game.state })}</div>;
  }
};
