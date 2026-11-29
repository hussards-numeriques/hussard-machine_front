import React, { useId } from 'react';
import type { MobilePlatform } from '../../lib/installPlatform';

const SPARKLE_PATH = 'M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z';

const CameraCutout: React.FC<{ platform: MobilePlatform }> = ({ platform }) =>
  platform === 'ios' ? (
    <rect x="86" y="37" width="28" height="9" rx="4.5" fill="#1e293b" />
  ) : (
    <circle cx="100" cy="41" r="4.5" fill="#1e293b" />
  );

const Hourglass: React.FC = () => (
  <g transform="translate(100 104)">
    <path d="M-12 -17 H12 M-12 17 H12" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
    <path
      d="M-9 -17 C-9 -6 -2 -4 0 0 C2 -4 9 -6 9 -17 M-9 17 C-9 6 -2 4 0 0 C2 4 9 6 9 17"
      fill="none"
      stroke="#ffffff"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M-5 -11 H5 L0 -3 Z" fill="#fbbf24" />
    <path d="M-7 15 C-5 9 5 9 7 15 Z" fill="#fbbf24" />
  </g>
);

export const ComingSoonIllustration: React.FC<{
  platform: MobilePlatform;
  className?: string;
}> = ({ platform, className }) => {
  const gradientId = `coming-soon-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  return (
    <svg viewBox="0 0 200 220" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#312e81" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="112" r="92" fill="#eef2ff" />
      <rect
        x="55"
        y="22"
        width="90"
        height="180"
        rx="20"
        fill="#ffffff"
        stroke="#312e81"
        strokeWidth="4"
      />
      <rect x="63" y="31" width="74" height="162" rx="13" fill="#f8fafc" />
      <CameraCutout platform={platform} />
      <rect x="74" y="78" width="52" height="52" rx="14" fill={`url(#${gradientId})`} />
      <Hourglass />
      <rect x="76" y="144" width="48" height="7" rx="3.5" fill="#c7d2fe" />
      <rect x="86" y="157" width="28" height="7" rx="3.5" fill="#e0e7ff" />
      <rect x="88" y="183" width="24" height="4" rx="2" fill="#cbd5e1" />
      <g fill="#fbbf24" className="motion-safe:animate-pulse">
        <path d={SPARKLE_PATH} transform="translate(36 62)" />
        <path d={SPARKLE_PATH} transform="translate(166 96) scale(0.7)" />
        <path d={SPARKLE_PATH} transform="translate(42 170) scale(0.55)" />
      </g>
    </svg>
  );
};
