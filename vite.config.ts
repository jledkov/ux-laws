import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function analyticsPathPrefixes(): string[] {
  const prefixes = ['/_vercel/'];
  const raw =
    process.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG ??
    process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG;
  if (!raw) return prefixes;
  try {
    const scriptSrc = JSON.parse(raw)?.analytics?.scriptSrc;
    if (typeof scriptSrc !== 'string' || !scriptSrc) return prefixes;
    const pathname = scriptSrc.startsWith('http')
      ? new URL(scriptSrc).pathname
      : scriptSrc;
    const prefix = pathname.replace(/\/script\.js$/, '');
    if (prefix && prefix !== '/' && !prefixes.includes(`${prefix}/`) && !prefixes.includes(prefix)) {
      prefixes.push(prefix.endsWith('/') ? prefix : `${prefix}/`);
    }
  } catch {
    /* Vercel injects this config at deploy time when Web Analytics is enabled. */
  }
  return prefixes;
}

function analyticsDenylist(): RegExp[] {
  return analyticsPathPrefixes().map((prefix) => {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`^${escaped}`);
  });
}

function analyticsRuntimeCaching() {
  return analyticsPathPrefixes().map((prefix) => {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return {
      urlPattern: new RegExp(`${escaped}`),
      handler: 'NetworkOnly' as const,
    };
  });
}

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: [
        'favicon.ico',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
        'og-cover.png',
        'robots.txt',
        'sitemap.xml',
      ],
      manifest: {
        name: 'UX Cheater',
        short_name: 'UX Cheater',
        id: '/',
        description: 'UX Cheater helps designers win design reviews with ten UX laws, a phrase to say in review, and a short quiz in English or Russian.',
        lang: 'en',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        categories: ['education'],
        background_color: '#f4f3ee',
        theme_color: '#e12d1b',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,png,webmanifest,xml,txt,ico}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: analyticsDenylist(),
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: analyticsRuntimeCaching(),
      },
    }),
  ],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    sourcemap: false,
  },
});
