import type { MobilePlatform } from '../../lib/installPlatform';

export const PLATFORM_KEYS = {
  ios: {
    tab: 'install.ios.tab',
    storeTitle: 'install.ios.storeTitle',
    storeText: 'install.ios.storeText',
    storeCta: 'install.ios.storeCta',
    comingSoonText: 'install.ios.comingSoonText',
    steps: [
      'install.ios.steps.browser',
      'install.ios.steps.share',
      'install.ios.steps.add',
      'install.ios.steps.confirm',
    ],
  },
  android: {
    tab: 'install.android.tab',
    storeTitle: 'install.android.storeTitle',
    storeText: 'install.android.storeText',
    storeCta: 'install.android.storeCta',
    comingSoonText: 'install.android.comingSoonText',
    steps: [
      'install.android.steps.browser',
      'install.android.steps.menu',
      'install.android.steps.add',
      'install.android.steps.confirm',
    ],
  },
} as const satisfies Record<MobilePlatform, object>;

export const tabId = (platform: MobilePlatform): string => `install-tab-${platform}`;

export const panelId = (platform: MobilePlatform): string => `install-panel-${platform}`;
