import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGame } from '../contexts/useGame';
import { useAuth } from '../contexts/useAuth';
import { useSubscriptionStatus } from '../hooks/useSubscription';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Mascot } from '../components/Mascot';
import { useShinySession } from '../hooks/useShinySession';
import { isInstalledApp } from '../lib/installPlatform';
import { DownloadIcon } from '../components/install/InstallIcons';
import { resolveApiErrorMessage } from '../lib/labels';
import { LEVELS, resolveLevelLabel } from '../lib/grades';
import { cn } from '../lib/utils';
import { Trans, useTranslation } from 'react-i18next';

const DEFAULT_MAX_PLAYERS = 6;

const InstallAppLink: React.FC = () => {
  const { t } = useTranslation();
  return (
    <Link
      to="/app"
      className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-500 hover:border-primary hover:text-primary transition-colors"
    >
      <DownloadIcon className="h-4 w-4" />
      {t('install.homeLink')}
    </Link>
  );
};

const MENU_ICON_PATHS = {
  practice: 'M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11',
  lessons: 'M12 6v14M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2',
  join: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18',
  create: 'M12 5v14M5 12h14',
  chevron: 'm9 6 6 6-6 6',
} as const;

const MenuIcon: React.FC<{ name: keyof typeof MENU_ICON_PATHS; className?: string }> = ({
  name,
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d={MENU_ICON_PATHS[name]} />
  </svg>
);

interface MenuRowProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: 'practice' | 'lessons' | 'join' | 'create';
  label: string;
  details: React.ReactNode;
  iconClassName?: string;
}

const MenuRow: React.FC<MenuRowProps> = ({
  icon,
  label,
  details,
  iconClassName = 'bg-indigo-50 text-primary',
  ...props
}) => (
  <button
    type="button"
    className="group flex w-full items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-3 text-left transition-colors hover:border-primary hover:bg-indigo-50/40 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-primary-light"
    {...props}
  >
    <span
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
        iconClassName
      )}
    >
      <MenuIcon name={icon} className="h-5 w-5" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-extrabold text-slate-800">{label}</span>
      <span className="block text-sm leading-snug text-slate-500">{details}</span>
    </span>
    <MenuIcon
      name="chevron"
      className="h-5 w-5 shrink-0 text-slate-300 transition-colors group-hover:text-primary"
    />
  </button>
);

const FIELD_LABEL_CLASS = 'ml-1 text-sm font-extrabold text-slate-600';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const isShiny = useShinySession();
  const { client } = useGame();
  const { user, isAuthenticated, client: authClient } = useAuth();
  const { data: subscriptionStatus, isLoading: isSubscriptionStatusLoading } =
    useSubscriptionStatus();
  const navigate = useNavigate();
  const [name, setName] = React.useState('');
  const [code, setCode] = React.useState('');
  const [mode, setMode] = React.useState<'MENU' | 'JOIN' | 'CREATE'>('MENU');
  const [error, setError] = React.useState('');
  const [createLevel, setCreateLevel] = React.useState<(typeof LEVELS)[number]>('CP');
  const [createMaxPlayers, setCreateMaxPlayers] = React.useState(DEFAULT_MAX_PLAYERS);

  const effectiveName = isAuthenticated && user ? user.username : name;
  const canCreateLobby = isAuthenticated && (subscriptionStatus?.active ?? false);
  const isCreateLockedBehindSubscription = !canCreateLobby && !isSubscriptionStatusLoading;

  const goToGame = (gameId: string, playerName: string) => {
    const token = isAuthenticated ? authClient.getAccessToken() : null;
    navigate(`/game/${gameId}`, { state: { playerName, token } });
  };

  const requireName = (): boolean => {
    if (!effectiveName.trim()) {
      setError(t('home.errors.nameRequired'));
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!requireName()) return;
    if (createMaxPlayers < 2 || createMaxPlayers > 30 || Number.isNaN(createMaxPlayers)) {
      setError(t('home.errors.seatsRange'));
      return;
    }
    const token = authClient.getAccessToken();
    if (!token) {
      setError(t('home.errors.createFailed'));
      return;
    }
    try {
      const gameId = await client.createLobby({
        level: createLevel,
        maxPlayers: createMaxPlayers,
        token,
      });
      goToGame(gameId, effectiveName);
    } catch (createError) {
      setError(resolveApiErrorMessage(createError, t('home.errors.createFailed'), t));
    }
  };

  const handleQuickGame = () => {
    if (!requireName()) return;
    const token = isAuthenticated ? authClient.getAccessToken() : null;
    navigate('/game', { state: { playerName: effectiveName, token } });
  };

  const handleJoin = () => {
    if (!requireName()) return;
    if (!code.trim()) {
      setError(t('home.errors.codeRequired'));
      return;
    }
    goToGame(code, effectiveName);
  };

  return (
    <div className="flex w-full flex-1 flex-col items-center">
      <section className="w-full rounded-b-[2.5rem] bg-gradient-to-b from-primary to-indigo-500 px-4 pb-16 pt-16 text-center text-white sm:pt-12">
        <Mascot
          pose="joyeux"
          shiny={isShiny}
          bare={!isShiny}
          title="Rushy"
          className="mx-auto h-36 w-36 sm:h-44 sm:w-44"
        />
        <h1 className="-mt-3 text-4xl font-black tracking-tight sm:text-5xl">Calc Rush</h1>
        <p className="mt-2 font-bold text-indigo-100">{t('home.tagline')}</p>
      </section>

      <div className="-mt-10 w-full max-w-md space-y-6 px-4 pb-8">
        <div className="w-full space-y-4 rounded-3xl border-2 border-slate-100 bg-white p-5 shadow-xl sm:p-6">
          {isAuthenticated && user ? (
            <div className="text-center font-bold text-slate-600">
              <Trans
                i18nKey="home.loggedInAs"
                values={{ username: user.username }}
                components={{ name: <span className="text-primary-dark" /> }}
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="home-name" className={FIELD_LABEL_CLASS}>
                {t('home.yourName')}
              </label>
              <Input
                id="home-name"
                placeholder={t('home.namePlaceholder')}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          {mode === 'MENU' && (
            <div className="flex flex-col gap-3">
              <div className="space-y-2">
                <Button size="lg" className="w-full" onClick={handleQuickGame}>
                  {t('home.rankedGame')}
                </Button>
                <p className="px-2 text-center text-sm leading-snug text-slate-500">
                  {t('home.rankedDetails')}
                </p>
              </div>
              {canCreateLobby && (
                <MenuRow
                  icon="lessons"
                  iconClassName="bg-amber-50 text-amber-600"
                  label={t('home.lessons')}
                  details={t('home.lessonsDetails')}
                  onClick={() => navigate('/lessons')}
                />
              )}
              {canCreateLobby && (
                <MenuRow
                  icon="practice"
                  iconClassName="bg-emerald-50 text-emerald-600"
                  label={t('home.practice')}
                  details={t('home.practiceDetails')}
                  onClick={() => navigate('/practice')}
                />
              )}
              <div className="flex items-center gap-3 pt-1 text-sm font-bold text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                {t('home.friendsOrClass')}
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <MenuRow
                icon="join"
                label={t('home.joinWithCode')}
                details={t('home.joinDetails')}
                onClick={() => setMode('JOIN')}
              />
              <MenuRow
                icon="create"
                iconClassName="bg-amber-50 text-amber-600"
                label={t('home.createPrivate')}
                details={
                  <>
                    {t('home.createDetails')}
                    {isCreateLockedBehindSubscription && (
                      <span className="block pt-1 font-bold">
                        <Trans
                          i18nKey="home.includedIn"
                          components={{
                            plus: (
                              <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text font-black text-transparent" />
                            ),
                          }}
                        />
                      </span>
                    )}
                  </>
                }
                disabled={isSubscriptionStatusLoading}
                onClick={() =>
                  isCreateLockedBehindSubscription ? navigate('/subscription') : setMode('CREATE')
                }
              />
            </div>
          )}

          {mode === 'JOIN' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="home-code" className={FIELD_LABEL_CLASS}>
                  {t('home.inviteCode')}
                </label>
                <Input
                  id="home-code"
                  placeholder="ABCD"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={4}
                  className="font-mono font-bold tracking-[0.4em]"
                />
              </div>
              <Button size="lg" className="w-full" onClick={handleJoin}>
                {t('home.letsGo')}
              </Button>
              <Button variant="secondary" className="w-full" onClick={() => setMode('MENU')}>
                {t('common.back')}
              </Button>
            </div>
          )}

          {mode === 'CREATE' && (
            <div className="space-y-4">
              <h2 className="text-center text-xl font-black text-slate-700">
                {t('home.privateGame')}
              </h2>
              <div className="space-y-1.5">
                <label htmlFor="home-level" className={FIELD_LABEL_CLASS}>
                  {t('home.questionLevel')}
                </label>
                <select
                  id="home-level"
                  className="w-full rounded-xl border-2 border-slate-300 bg-white p-4 text-center text-xl font-bold outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary-light"
                  value={createLevel}
                  onChange={(e) => setCreateLevel(e.target.value as (typeof LEVELS)[number])}
                >
                  {LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {resolveLevelLabel(level, t, 'long')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="home-seats" className={FIELD_LABEL_CLASS}>
                  {t('home.seats')}
                </label>
                <Input
                  id="home-seats"
                  type="number"
                  min={2}
                  max={30}
                  value={createMaxPlayers}
                  onChange={(e) => setCreateMaxPlayers(Number(e.target.value))}
                />
              </div>
              <Button size="lg" className="w-full" onClick={handleCreate}>
                {t('home.createGame')}
              </Button>
              <Button variant="secondary" className="w-full" onClick={() => setMode('MENU')}>
                {t('common.back')}
              </Button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="animate-shake rounded-xl bg-rose-100 p-3 text-center font-bold text-rose-700"
            >
              {error}
            </div>
          )}
        </div>

        {!isInstalledApp() && (
          <div className="text-center">
            <InstallAppLink />
          </div>
        )}
      </div>
    </div>
  );
};
