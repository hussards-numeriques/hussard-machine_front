import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSoundToggle } from '../hooks/useSoundToggle';
import { cn } from '../lib/utils';

const SpeakerIcon: React.FC<{ enabled: boolean }> = ({ enabled }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-5 w-5"
  >
    <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
    {enabled ? (
      <>
        <path d="M15.5 9a4 4 0 0 1 0 6" />
        <path d="M18.5 6a8 8 0 0 1 0 12" />
      </>
    ) : (
      <path d="m16 9 5 6m0-6-5 6" />
    )}
  </svg>
);

export const SoundToggle: React.FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  const [enabled, setEnabled] = useSoundToggle();
  const label = enabled ? t('soundToggle.mute') : t('soundToggle.unmute');
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setEnabled(!enabled)}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full transition-colors',
        enabled ? 'text-slate-600 hover:text-primary' : 'text-slate-400 hover:text-slate-600',
        className
      )}
    >
      <SpeakerIcon enabled={enabled} />
    </button>
  );
};
