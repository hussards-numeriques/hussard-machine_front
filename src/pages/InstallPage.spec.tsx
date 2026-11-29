import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../i18n';
import type { StoreListing } from '../services/appStores';
import { InstallPage } from './InstallPage';

const { getStoreListing } = vi.hoisted(() => ({
  getStoreListing: vi.fn<(platform: 'ios' | 'android') => StoreListing>(() => ({
    kind: 'comingSoon',
  })),
}));
vi.mock('../services/appStores', () => ({ getStoreListing }));

const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131.0 Mobile Safari/537.36';

const renderPage = () =>
  render(
    <MemoryRouter>
      <InstallPage />
    </MemoryRouter>
  );

describe('InstallPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    getStoreListing.mockImplementation(() => ({ kind: 'comingSoon' }));
  });

  it('opens on the iPhone tab with the Safari home-screen steps', () => {
    renderPage();
    expect(screen.getByRole('tab', { name: 'iPhone' })).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveTextContent('Safari');
    expect(panel).toHaveTextContent("Sur l'écran d'accueil");
  });

  it('opens on the Android tab for Android visitors', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID_UA);
    renderPage();
    expect(screen.getByRole('tab', { name: 'Android' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Chrome');
  });

  it('switches platform with a click and with the arrow keys', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Android' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Chrome');
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Android' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'iPhone' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'iPhone' })).toHaveFocus();
  });

  it('announces the store app as coming soon when no store link is configured', () => {
    renderPage();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Bientôt disponible');
    expect(screen.queryByRole('link', { name: /App Store/ })).not.toBeInTheDocument();
  });

  it('links to the store when its URL is configured', () => {
    getStoreListing.mockImplementation((platform) =>
      platform === 'ios'
        ? { kind: 'available', url: 'https://apps.apple.com/app/id1234567890' }
        : { kind: 'comingSoon' }
    );
    renderPage();
    const link = screen.getByRole('link', { name: "Télécharger sur l'App Store" });
    expect(link).toHaveAttribute('href', 'https://apps.apple.com/app/id1234567890');
    expect(link).toHaveAttribute('target', '_blank');
  });
});
