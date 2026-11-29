import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectPlatform, isInstalledApp } from './installPlatform';

const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const stubStandaloneMedia = (matches: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches, media: query }));

describe('detectPlatform', () => {
  it('opens the Android tab on Android', () => {
    expect(detectPlatform(ANDROID_UA)).toBe('android');
  });

  it.each([IPHONE_UA, DESKTOP_UA, ''])('defaults to the iPhone tab for %s', (userAgent) => {
    expect(detectPlatform(userAgent)).toBe('ios');
  });
});

describe('isInstalledApp', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'standalone');
  });

  it('is false in a regular browser tab', () => {
    stubStandaloneMedia(false);
    expect(isInstalledApp()).toBe(false);
  });

  it('detects a home-screen app on Android and desktop', () => {
    stubStandaloneMedia(true);
    expect(isInstalledApp()).toBe(true);
  });

  it('detects a home-screen app on iOS', () => {
    stubStandaloneMedia(false);
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });
    expect(isInstalledApp()).toBe(true);
  });
});
