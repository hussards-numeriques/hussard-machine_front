import { describe, expect, it } from 'vitest';
import { resolveStoreListing } from './appStores';

describe('resolveStoreListing', () => {
  it('links to the store when a valid https URL is configured', () => {
    expect(resolveStoreListing('https://apps.apple.com/app/id1234567890')).toEqual({
      kind: 'available',
      url: 'https://apps.apple.com/app/id1234567890',
    });
  });

  it('ignores surrounding spaces', () => {
    expect(
      resolveStoreListing(' https://play.google.com/store/apps/details?id=fr.calcrush.app ')
    ).toEqual({
      kind: 'available',
      url: 'https://play.google.com/store/apps/details?id=fr.calcrush.app',
    });
  });

  it.each([undefined, '', '   ', 'not a url', 'http://insecure.example', 'javascript:alert(1)'])(
    'announces the app as coming soon for %s',
    (rawUrl) => {
      expect(resolveStoreListing(rawUrl)).toEqual({ kind: 'comingSoon' });
    }
  );
});
