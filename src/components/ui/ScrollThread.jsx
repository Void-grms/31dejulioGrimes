import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ScrollThread.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * A spider web thread drawn along the right edge of the viewport
 * that fills in as the user scrolls (DrawSVG-like effect).
 */
export default function ScrollThread() {
  const pathRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    gsap.to(path, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.3,
      },
    });

    return () => ScrollTrigger.getAll().forEach((t) => {
      if (t.vars?.trigger === document.body) t.kill();
    });
  }, []);

  return (
    <svg className="scroll-thread" viewBox="0 0 20 1000" preserveAspectRatio="none"
      fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        ref={pathRef}
        d="M10 0 Q 15 100, 10 200 Q 5 300, 10 400 Q 15 500, 10 600 Q 5 700, 10 800 Q 15 900, 10 1000"
        stroke="url(#thread-gradient)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="thread-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.6" />
          <stop offset="50%" stopColor="var(--accent-web)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
