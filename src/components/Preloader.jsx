import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './Preloader.css';

export default function Preloader({ onComplete }) {
  const containerRef = useRef(null);
  const counterRef = useRef(null);
  const webRef = useRef(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.body.classList.add('loading');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.remove('loading');
        onComplete?.();
      },
    });

    if (prefersReduced) {
      // Reduced motion: simple fade
      tl.to(containerRef.current, { opacity: 0, duration: 0.3, delay: 0.5 });
      return;
    }

    // Counter animation
    const counterObj = { val: 0 };
    tl.to(counterObj, {
      val: 100,
      duration: 2.2,
      ease: 'power2.inOut',
      onUpdate: () => setCount(Math.round(counterObj.val)),
    });

    // Web lines draw in (stroke-dashoffset animation)
    const webLines = webRef.current?.querySelectorAll('.web-line');
    if (webLines?.length) {
      webLines.forEach((line) => {
        const length = line.getTotalLength();
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
      });
      tl.to(webLines, {
        strokeDashoffset: 0,
        duration: 1.8,
        stagger: 0.08,
        ease: 'power2.inOut',
      }, 0.2);
    }

    // Flash + exit
    tl.to('.preloader__flash', {
      opacity: 1,
      duration: 0.15,
      ease: 'power4.in',
    }, '-=0.4');

    tl.to(containerRef.current, {
      yPercent: -100,
      duration: 0.8,
      ease: 'power4.inOut',
    }, '-=0.2');

    // Fail-safe: Force preloader removal after 3.8s regardless of animation status
    const safetyTimeout = setTimeout(() => {
      document.body.classList.remove('loading');
      onComplete?.();
    }, 3800);

    return () => {
      clearTimeout(safetyTimeout);
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div className="preloader" ref={containerRef}>
      <div className="preloader__halftone" />

      {/* Web SVG */}
      <svg
        ref={webRef}
        className="preloader__web"
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Radial web lines from center */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x2 = 200 + Math.cos(angle) * 200;
          const y2 = 200 + Math.sin(angle) * 200;
          return (
            <line
              key={`rad-${i}`}
              className="web-line"
              x1="200" y1="200"
              x2={x2} y2={y2}
              stroke="rgba(216,31,38,0.3)"
              strokeWidth="0.8"
            />
          );
        })}
        {/* Concentric rings */}
        {[50, 100, 150, 200].map((r) => (
          <circle
            key={`ring-${r}`}
            className="web-line"
            cx="200" cy="200" r={r}
            stroke="rgba(216,31,38,0.15)"
            strokeWidth="0.5"
            fill="none"
          />
        ))}
      </svg>

      {/* Counter */}
      <div className="preloader__content">
        <span className="preloader__counter" ref={counterRef}>
          {String(count).padStart(3, '0')}
        </span>
        <div className="preloader__label">LOADING</div>
      </div>

      {/* Flash overlay */}
      <div className="preloader__flash" />
    </div>
  );
}
