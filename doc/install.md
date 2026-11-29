# Install page — `/app`

Public page explaining how to install Calc Rush on a phone. The recommended path is the home-screen web app (PWA, `public/manifest.json`); store apps are linked when they exist.

## Files

| File                                                | Role                                                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `src/pages/InstallPage.tsx`                         | Page: Rushy + intro, « already installed » notice, perks, platform tabs, one panel per platform       |
| `src/components/install/PlatformTabs.tsx`           | Accessible `tablist` (arrow keys, roving `tabIndex`)                                                  |
| `src/components/install/HomeScreenSteps.tsx`        | Numbered home-screen steps (`<Trans>` with `<strong>` and the iOS share `<icon/>`)                    |
| `src/components/install/StoreCard.tsx`              | Store button when the listing is `available`, otherwise `ComingSoonIllustration` + translated caption |
| `src/components/install/ComingSoonIllustration.tsx` | Inline SVG (phone + app tile + hourglass), **no text** so it works in every language                  |
| `src/components/install/platformKeys.ts`            | i18n keys per platform, tab/panel ids                                                                 |
| `src/lib/installPlatform.ts`                        | `detectPlatform(userAgent)` (Android → `android`, everything else → `ios`), `isInstalledApp()`        |
| `src/services/appStores.ts`                         | Reads `VITE_IOS_APP_URL` / `VITE_ANDROID_APP_URL`, validates an https URL with zod → `StoreListing`   |

Both panels are always rendered; the inactive one has `hidden`. Crawlers therefore see the iPhone and the Android instructions, whatever user agent they announce.

## Store links

`StoreListing = { kind: 'available'; url } | { kind: 'comingSoon' }`. An empty, missing or non-https value gives `comingSoon`.

- App Store: `https://apps.apple.com/app/id<APP_ID>` (the id comes from App Store Connect once the app is created).
- Google Play: `https://play.google.com/store/apps/details?id=fr.calcrush.app` (`appId` in `capacitor.config.json`).

These are Vite variables, baked in at build time: set them in the hosting provider, then redeploy. The store button is our own styled button with translated text, not the official badges (images with built-in English text).

## Entry points

- `HomePage`: « Installer l'appli sur ton téléphone » pill below the main card, hidden when `isInstalledApp()`.
- `Footer`: « L'appli » link (internal link from every footer page, hidden in the native `mobile` build).
- `isInstalledApp()` is true in the Capacitor build (`MODE === 'mobile'`), in a home-screen app on iOS (`navigator.standalone`) and in a standalone PWA elsewhere (`display-mode: standalone`).

## SEO

`/app` is in `PAGE_TITLE_KEYS` (`install.title`), in `public/sitemap.xml` and in `FOOTER_PATHS`.
