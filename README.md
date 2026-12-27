# UX Cheater

Win design reviews with UX laws. A bilingual EN/RU cheat sheet for designers: ten laws grouped by author, situations with a phrase you can paste, and a two-minute quiz with a shareable result card.

![UX Cheater laws list, light theme](docs/home.png)

The page works offline after the first visit. It is a static PWA: no account and no backend. The browser keeps only the language, the theme, and the best quiz score. Answers never leave the browser. Vercel Web Analytics counts page views through same-origin requests; other third-party runtime requests stay off.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints. The first visit shows a welcome screen, then a language choice. The choice stays in `localStorage`.

```bash
npm run build
npm run preview
```

`npm run build` typechecks, writes the static site to `dist/`, and prerenders EN/RU pages with Open Graph tags, `sitemap.xml`, and icons. The JavaScript bundle is well under 150 KB gzipped, not counting the self-hosted font files.

## Deploy

The build is a static `dist/` folder with `vercel.json` rewrites, so Vercel can host it as a Vite project. The public URL used in canonical links, the sitemap, and Open Graph images is `site.json`. It defaults to `https://ux-cheater.ledkov.design`. Change that value if the domain is different, then build again. The app icon and the Open Graph image are the files supplied for this app: `public/icon-512.png` and `public/og-cover.png`.

## Add a law

1. Add an object to `src/data/laws.json` (`slug`, `name`, `author`, `summary`, `details` in both languages, at least a soft and a firm phrase, two `related` slugs, and a `source` URL).
2. Point new rows in `src/data/situations.json` at the slug, and add questions to `src/data/quiz.json` (the pool stays at 12 or more; each run picks 8).
3. Run `npm run build`. The data check, Open Graph images, sitemap, and prerendered pages pick the law up.

## Stack

Built on [LEDS](https://github.com/jledkov/ledkov-design/tree/main/leds), the same design system as [Design Speak](https://design-speak.ledkov.design/). The screens follow Design Speak: a poster, a language choice, tabbed lists, and Settings. `leds.css` is the system; `src/app.css` holds only this app’s layout. Type, colour, space and components come from LEDS (`.ds-*` classes, system font). Vite and vanilla TypeScript cover routes, typed JSON and the service worker.

To refresh LEDS after an upstream change:

```bash
cp /path/to/ledkov-design/leds/dist/leds.css ./leds.css
```

## License

[MIT](LICENSE) © Ivan Ledkov.

Vendor Inter files under `vendor/fonts/` are used only at build time to rasterize Open Graph images and icons. They are under the [SIL Open Font License](vendor/fonts/OFL.txt). The live UI uses the system font, per LEDS.
