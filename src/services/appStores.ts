import { z } from 'zod';
import type { MobilePlatform } from '../lib/installPlatform';

export type StoreListing = { kind: 'available'; url: string } | { kind: 'comingSoon' };

const storeUrlSchema = z.url({ protocol: /^https$/ });

const STORE_URL_ENV: Record<MobilePlatform, unknown> = {
  ios: import.meta.env.VITE_IOS_APP_URL,
  android: import.meta.env.VITE_ANDROID_APP_URL,
};

export const resolveStoreListing = (rawUrl: unknown): StoreListing => {
  const parsed = storeUrlSchema.safeParse(typeof rawUrl === 'string' ? rawUrl.trim() : rawUrl);
  return parsed.success ? { kind: 'available', url: parsed.data } : { kind: 'comingSoon' };
};

export const getStoreListing = (platform: MobilePlatform): StoreListing =>
  resolveStoreListing(STORE_URL_ENV[platform]);
