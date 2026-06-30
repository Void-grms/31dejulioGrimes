import { useEffect } from 'react';

/**
 * Returns true if the user prefers reduced motion.
 * Also sets a data-attribute on <html> for CSS usage.
 */
export function useReducedMotion() {
  const query =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  const prefersReduced = query?.matches ?? false;

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-reduced-motion',
      prefersReduced ? 'true' : 'false',
    );
  }, [prefersReduced]);

  return prefersReduced;
}
