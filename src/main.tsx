import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker in production builds for offline-first PWA installability.
// In development, unregister any stale dev service worker to avoid HMR client errors.
if (import.meta.env.PROD) {
  registerSW({
    immediate: true,
    onRegisteredSW() {
      // Service worker active for offline caching
    },
    onRegisterError() {
      // Gracefully continue if SW registration is blocked in restricted preview iframes
    },
  });
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const reg of registrations) {
      if (reg.active?.scriptURL.includes('dev-sw') || reg.installing?.scriptURL.includes('dev-sw') || reg.waiting?.scriptURL.includes('dev-sw')) {
        reg.unregister().catch(() => {});
      }
    }
  }).catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
