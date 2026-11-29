import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { MobilePlatform } from '../../lib/installPlatform';
import { ShareIcon } from './InstallIcons';
import { PLATFORM_KEYS } from './platformKeys';

const STEP_COMPONENTS = {
  strong: <strong className="font-black text-slate-700" />,
  icon: <ShareIcon className="inline h-4 w-4 -mt-1 text-primary" />,
};

export const HomeScreenSteps: React.FC<{ platform: MobilePlatform }> = ({ platform }) => {
  const { t } = useTranslation();
  return (
    <section className="bg-white rounded-3xl shadow-lg border-2 border-slate-100 p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-black text-slate-700">{t('install.homeScreenTitle')}</h2>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-700">
          {t('install.recommended')}
        </span>
      </div>
      <ol className="space-y-4">
        {PLATFORM_KEYS[platform].steps.map((key, index) => (
          <li key={key} className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-white">
              {index + 1}
            </span>
            <p className="pt-1 text-slate-600 text-sm leading-relaxed">
              <Trans i18nKey={key} components={STEP_COMPONENTS} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
};
