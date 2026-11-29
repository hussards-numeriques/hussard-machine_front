import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MOBILE_PLATFORMS, type MobilePlatform } from '../../lib/installPlatform';
import { cn } from '../../lib/utils';
import { PLATFORM_KEYS, panelId, tabId } from './platformKeys';

const neighbour = (platform: MobilePlatform, step: number): MobilePlatform => {
  const index = MOBILE_PLATFORMS.indexOf(platform);
  const count = MOBILE_PLATFORMS.length;
  return MOBILE_PLATFORMS[(index + step + count) % count];
};

const ARROW_STEPS: Partial<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };

export const PlatformTabs: React.FC<{
  selected: MobilePlatform;
  onSelect: (platform: MobilePlatform) => void;
}> = ({ selected, onSelect }) => {
  const { t } = useTranslation();
  const tabsRef = useRef<Partial<Record<MobilePlatform, HTMLButtonElement | null>>>({});

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const step = ARROW_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = neighbour(selected, step);
    onSelect(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={t('install.platforms')}
      onKeyDown={handleKeyDown}
      className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/70 p-1"
    >
      {MOBILE_PLATFORMS.map((platform) => {
        const isSelected = platform === selected;
        return (
          <button
            key={platform}
            ref={(node) => {
              tabsRef.current[platform] = node;
            }}
            type="button"
            role="tab"
            id={tabId(platform)}
            aria-selected={isSelected}
            aria-controls={panelId(platform)}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(platform)}
            className={cn(
              'rounded-xl py-2.5 text-base font-black transition-all',
              isSelected
                ? 'bg-white text-primary-dark shadow'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {t(PLATFORM_KEYS[platform].tab)}
          </button>
        );
      })}
    </div>
  );
};
