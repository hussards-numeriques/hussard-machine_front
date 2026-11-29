export type MobilePlatform = 'ios' | 'android';

export const MOBILE_PLATFORMS: readonly MobilePlatform[] = ['ios', 'android'];

const ANDROID_PATTERN = /android/i;

export const detectPlatform = (userAgent: string): MobilePlatform =>
  ANDROID_PATTERN.test(userAgent) ? 'android' : 'ios';

type StandaloneNavigator = Navigator & { standalone?: boolean };

const matchesStandaloneDisplay = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(display-mode: standalone)').matches;

export const isInstalledApp = (): boolean => {
  const nav: StandaloneNavigator = navigator;
  return import.meta.env.MODE === 'mobile' || nav.standalone === true || matchesStandaloneDisplay();
};
