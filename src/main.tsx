import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    gm_authFailure?: () => void;
    __gamyamQuotaHooked?: boolean;
  }
}

function dispatchQuotaExceeded(): void {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
}

// Tier 1 quota defense: detect Maps JS SDK global auth/quota failures
// before React mounts so any early SDK message is captured.
if (typeof window !== 'undefined' && !window.__gamyamQuotaHooked) {
  window.__gamyamQuotaHooked = true;

  const prevAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    dispatchQuotaExceeded();
    if (typeof prevAuthFailure === 'function') {
      prevAuthFailure();
    }
  };

  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const joined = args
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item instanceof Error) return item.message;
        try {
          return JSON.stringify(item);
        } catch {
          return String(item);
        }
      })
      .join(' ');

    if (
      /OverQuotaMapError|QuotaExceededError|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT/i.test(
        joined
      )
    ) {
      dispatchQuotaExceeded();
    }

    originalConsoleError(...args);
  };
}

createRoot(document.getElementById('root')!).render(<App />);
