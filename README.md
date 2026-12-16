# UX Laws

Win design reviews with UX laws. A bilingual EN/RU cheat sheet for designers: ten laws, a phrase you can paste into a review, and a two-minute quiz with a shareable result card.

![UX Laws home, light theme](docs/home.png)

The page works offline after the first visit. It is a static PWA: no account, no backend, no runtime requests to other services. The browser keeps only the language, the theme, and the best quiz score.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints. The first visit follows the browser language, then the choice stays in `localStorage`.

```bash
npm run build
npm run preview
```

`npm run build` typechecks, writes the static site to `dist/`, and prerenders EN/RU pages with Open Graph tags, `sitemap.xml`, and icons. The JavaScript bundle is well under 150 KB gzipped, not counting the self-hosted font files.

## Deploy

The build is a static `dist/` folder with `vercel.json` rewrites, so Vercel can host it as a Vite project. The public URL used in canonical links, the sitemap, and Open Graph images is `site.json`. It defaults to `https://ux-laws.ledkov.design`. Change that value if the domain is different, then build again.

## Add a law

1. Add an object to `src/data/laws.json` (`slug`, both languages, at least a soft and a firm phrase, `demo` id, two `related` slugs, and a `source` URL).
2. Draw the before/after in `src/demos.ts` under that demo id. Keep it HTML and CSS.
3. Point new rows in `src/data/situations.json` at the slug, and add questions to `src/data/quiz.json` (the pool stays at 12 or more; each run picks 8).
4. Run `npm run build`. The data check, Open Graph images, sitemap, and prerendered pages pick the law up.

## Stack

[Design Speak](https://design-speak.ledkov.design/) is one HTML file on the LEDS tokens: warm paper, ink, a single red, no decoration. This app keeps that tone. It uses Vite and vanilla TypeScript because it has routes, typed JSON, and a service worker. The dark theme uses a cool background. Inter is self-hosted, Latin and Cyrillic.

## License

[MIT](LICENSE) © Ivan Ledkov.

Inter, used to rasterize Open Graph images, is under the [SIL Open Font License](vendor/fonts/OFL.txt).
