import { useState, useEffect, useCallback } from 'react';

/**
 * Tracks mouse position with optional lerp smoothing.
 * Returns { x, y } in viewport pixels.
 * Only active on non-touch devices.
 */
export function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = useCallback((e) => {
    setPos({ x: e.clientX, y: e.clientY });
  }, []);

  useEffect(() => {
    // Skip on touch-only devices
    if (window.matchMedia('(pointer: coarse)').matches) return;
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [handleMove]);

  return pos;
}
