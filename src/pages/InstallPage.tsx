import React, { useState } from 'react';
import { UiIcon } from '../components/UiIcon';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mascot } from '../components/Mascot';
import { HomeScreenSteps } from '../components/install/HomeScreenSteps';
import { PlatformTabs } from '../components/install/PlatformTabs';
import { StoreCard } from '../components/install/StoreCard';
import { panelId, tabId } from '../components/install/platformKeys';
import {
  detectPlatform,
  isInstalledApp,
  MOBILE_PLATFORMS,
  type MobilePlatform,
} from '../lib/installPlatform';

const PERKS = [
  { icon: 'phone', key: 'install.perks.fullscreen' },
  { icon: 'bolt', key: 'install.perks.oneTap' },
  { icon: 'gift', key: 'install.perks.free' },
] as const;

const Perks: React.FC = () => {
  const { t } = useTranslation();
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {PERKS.map(({ icon, key }) => (
        <li
          key={key}
          className="flex items-center gap-2 rounded-2xl border-2 border-slate-100 bg-white px-3 py-2.5 text-sm font-bold text-slate-600"
        >
          <UiIcon name={icon} className="text-xl" />
          {t(key)}
        </li>
      ))}
    </ul>
  );
};

const AlreadyInstalledNotice: React.FC = () => {
  const { t } = useTranslation();
  return (
    <p className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
      ✓ {t('install.alreadyInstalled')}
    </p>
  );
};

const PlatformPanel: React.FC<{ platform: MobilePlatform; isSelected: boolean }> = ({
  platform,
  isSelected,
}) => (
  <div
    role="tabpanel"
    id={panelId(platform)}
    aria-labelledby={tabId(platform)}
    hidden={!isSelected}
    className="space-y-6"
  >
    <HomeScreenSteps platform={platform} />
    <StoreCard platform={platform} />
  </div>
);

export const InstallPage: React.FC = () => {
  const { t } = useTranslation();
  const [platform, setPlatform] = useState<MobilePlatform>(() =>
    detectPlatform(navigator.userAgent)
  );

  return (
    <div className="min-h-screen p-4 pt-20 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Mascot pose="clindoeil" title="Rushy" className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-primary-dark">{t('install.title')}</h1>
          <p className="text-slate-600 text-sm leading-relaxed">{t('install.intro')}</p>
        </div>
      </div>

      {isInstalledApp() && <AlreadyInstalledNotice />}

      <Perks />

      <PlatformTabs selected={platform} onSelect={setPlatform} />

      {MOBILE_PLATFORMS.map((p) => (
        <PlatformPanel key={p} platform={p} isSelected={p === platform} />
      ))}

      <div className="text-center pb-8">
        <Link
          to="/"
          className="text-sm font-bold text-slate-400 hover:text-primary transition-colors"
        >
          {t('common.backHome')}
        </Link>
      </div>
    </div>
  );
};
