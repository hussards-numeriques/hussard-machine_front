import React from 'react';
import { useTranslation } from 'react-i18next';
import type { MobilePlatform } from '../../lib/installPlatform';
import { getStoreListing } from '../../services/appStores';
import { ComingSoonIllustration } from './ComingSoonIllustration';
import { DownloadIcon } from './InstallIcons';
import { PLATFORM_KEYS } from './platformKeys';

const StoreAvailable: React.FC<{ platform: MobilePlatform; url: string }> = ({ platform, url }) => {
  const { t } = useTranslation();
  const keys = PLATFORM_KEYS[platform];
  return (
    <div className="space-y-4">
      <p className="text-slate-600 text-sm leading-relaxed">{t(keys.storeText)}</p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-xl border-b-4 border-primary-dark bg-primary px-6 py-3 font-bold text-white transition-all hover:bg-primary-dark/90 active:translate-y-1 active:border-b-0"
      >
        <DownloadIcon className="h-5 w-5" />
        {t(keys.storeCta)}
      </a>
    </div>
  );
};

const StoreComingSoon: React.FC<{ platform: MobilePlatform }> = ({ platform }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
      <ComingSoonIllustration platform={platform} className="h-40 w-40 shrink-0" />
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-secondary/30 px-3 py-1 text-xs font-black uppercase tracking-wide text-yellow-900">
          {t('install.comingSoon')}
        </span>
        <p className="text-slate-600 text-sm leading-relaxed">
          {t(PLATFORM_KEYS[platform].comingSoonText)}
        </p>
      </div>
    </div>
  );
};

export const StoreCard: React.FC<{ platform: MobilePlatform }> = ({ platform }) => {
  const { t } = useTranslation();
  const listing = getStoreListing(platform);
  return (
    <section className="bg-white rounded-3xl shadow-lg border-2 border-slate-100 p-6 sm:p-8 space-y-4">
      <h2 className="text-xl font-black text-slate-700">{t(PLATFORM_KEYS[platform].storeTitle)}</h2>
      {listing.kind === 'available' ? (
        <StoreAvailable platform={platform} url={listing.url} />
      ) : (
        <StoreComingSoon platform={platform} />
      )}
    </section>
  );
};
