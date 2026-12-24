# SEO

Static files plus one route-aware component, no library. Production URL: `https://www.calc-rush.fr/`.

| Where                                      | Role                                                                                                                                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                               | Meta tags (description, author, theme-color), Open Graph, Twitter Cards. **No canonical here**: every route serves this file, so a static one would make each page a duplicate of / |
| `src/components/SeoHead.tsx`, `lib/seo.ts` | On each route change, sets a self-referencing `<link rel="canonical">` and the document title (`PAGE_TITLE_KEYS` maps public pages to their i18n title key)                         |
| `public/robots.txt`                        | Crawler directives + sitemap reference                                                                                                                                              |
| `public/sitemap.xml`                       | Public pages                                                                                                                                                                        |
| `public/manifest.json`                     | PWA manifest (name, icons, theme)                                                                                                                                                   |

## Adding a public page

1. Add it to `PAGE_TITLE_KEYS` (`src/lib/seo.ts`).
2. Add it to `public/sitemap.xml` with today's `lastmod`. Priority: home 1.0, product content about 0.6, legal pages 0.3.

Leave out login-gated pages (`/profile`, `/settings`, …) and `/vip` (hidden on purpose, see [subscription.md](subscription.md)).

## Changing the site name, description or theme color

Update every occurrence: `index.html`, `public/manifest.json`, and the title constants in `src/lib/seo.ts`.

Crawlers always get the French site, see [i18n.md](i18n.md).
