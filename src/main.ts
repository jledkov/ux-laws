import '../leds.css';
import './app.css';
import { inject } from '@vercel/analytics';
import { boot } from './app';

if (import.meta.env.PROD) {
  inject(
    { mode: 'production' },
    import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG,
  );
}

boot();
