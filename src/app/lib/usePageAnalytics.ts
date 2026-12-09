import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { trackPageView } from './supabase';

/**
 * Tracks page views on route changes by sending analytics to the server.
 * Deduplicates rapid navigations to the same path.
 */
export function usePageAnalytics() {
  const location = useLocation();
  const lastTracked = useRef('');

  useEffect(() => {
    // Local development and forks should not write to the production analytics.
    if (import.meta.env.DEV) return;

    const path = location.pathname;
    if (path === lastTracked.current) return;
    lastTracked.current = path;

    // Fire and forget — don't block UI
    trackPageView(path).catch(() => {
      // Silently ignore analytics failures — non-critical
    });
  }, [location.pathname]);
}