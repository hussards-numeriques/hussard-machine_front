import React from 'react';
import { cn } from '../lib/utils';

const ICONS = {
  back: (
    <path
      d="M11 5l-7 7 7 7M4.5 12H20"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  lock: (
    <>
      <path
        d="M8 10V7.5a4 4 0 0 1 8 0V10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4.8" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </>
  ),
  globe: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="3.8" ry="9" />
      <path d="M3.5 12h17" />
    </g>
  ),
  bulb: (
    <>
      <path
        d="M12 2.5a7 7 0 0 0-4.2 12.6c.7.6 1.2 1.4 1.2 2.4h6c0-1 .5-1.8 1.2-2.4A7 7 0 0 0 12 2.5Z"
        fill="#fbbf24"
      />
      <rect x="9" y="18.5" width="6" height="3" rx="1.5" fill="#312e81" />
    </>
  ),
  trophy: (
    <>
      <path
        d="M7 4.5H4.5V6A3 3 0 0 0 7 9M17 4.5h2.5V6A3 3 0 0 1 17 9"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7 3h10v5a5 5 0 0 1-10 0V3Z" fill="#fbbf24" />
      <rect x="11" y="12.5" width="2" height="4.5" fill="#f59e0b" />
      <rect x="7.5" y="16.5" width="9" height="4" rx="1.5" fill="#312e81" />
    </>
  ),
  phone: (
    <>
      <rect x="6.5" y="2" width="11" height="20" rx="3" fill="#4f46e5" />
      <rect x="8.5" y="5" width="7" height="11" rx="1" fill="#c7d2fe" />
      <circle cx="12" cy="19" r="1.1" fill="#fff" />
    </>
  ),
  bolt: <path d="M13.5 2 5 13.5h5.5L9.5 22 19 10h-5.8L13.5 2Z" fill="#fbbf24" />,
  gift: (
    <>
      <path
        d="M12 8C10.5 4 6 4.5 7.5 7.2 8 8 12 8 12 8Zm0 0c1.5-4 6-3.5 4.5-.8C16 8 12 8 12 8Z"
        fill="#fbbf24"
      />
      <rect x="3.5" y="8" width="17" height="4.5" rx="1.2" fill="#4f46e5" />
      <rect x="5" y="12.5" width="14" height="8.5" rx="1.5" fill="#6366f1" />
      <rect x="10.75" y="8" width="2.5" height="13" fill="#fbbf24" />
    </>
  ),
} as const;

export type UiIconName = keyof typeof ICONS;

const ICON_CLASS = 'inline-block h-[1em] w-[1em] shrink-0 align-[-0.125em]';

export const UiIcon: React.FC<{ name: UiIconName; className?: string }> = ({ name, className }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    data-icon={name}
    className={cn(ICON_CLASS, className)}
  >
    {ICONS[name]}
  </svg>
);

const MEDAL_METALS = ['grade-metal-gold', 'grade-metal-silver', 'grade-metal-bronze'] as const;

export const RankMedal: React.FC<{ rank: number; className?: string }> = ({ rank, className }) => {
  const metal = MEDAL_METALS[rank - 1];
  if (!metal) return <span className={cn('text-[0.55em] font-black', className)}>#{rank}</span>;
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={`#${rank}`}
      data-icon="medal"
      className={cn(ICON_CLASS, metal, className)}
    >
      <path d="M7.5 1.5h3.5l2 7.5H9.5z" fill="#4f46e5" />
      <path d="M16.5 1.5H13L11 9h3.5z" fill="#6366f1" />
      <circle
        cx="12"
        cy="15"
        r="6.5"
        fill="var(--metal-mid)"
        stroke="var(--metal-dark)"
        strokeWidth="1.5"
      />
      <text
        x="12"
        y="17.8"
        textAnchor="middle"
        fontSize="8"
        fontWeight="900"
        fill="var(--metal-ink)"
      >
        {rank}
      </text>
    </svg>
  );
};
