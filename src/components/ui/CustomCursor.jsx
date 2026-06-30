import { useEffect, useRef, useState } from 'react';
import './CustomCursor.css';

/**
 * Custom cursor — web reticle that scales on interactive elements.
 * Desktop only; hidden on touch and reduced-motion.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    // Skip on touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    };

    // Lerp ring to follow
    let raf;
    const follow = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) scale(${isHovering ? 1.8 : 1})`;
      raf = requestAnimationFrame(follow);
    };

    // Detect interactive elements
    const onOver = (e) => {
      const target = e.target.closest('button, a, [data-cursor-hover]');
      setIsHovering(!!target);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    follow();

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(raf);
    };
  }, [isHovering]);

  // Don't render on touch
  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
    return null;
  }

  return (
    <>
      <div ref={dotRef} className={`cursor-dot ${isHovering ? 'cursor-dot--hover' : ''}`} />
      <div ref={ringRef} className={`cursor-ring ${isHovering ? 'cursor-ring--hover' : ''}`} />
    </>
  );
}
