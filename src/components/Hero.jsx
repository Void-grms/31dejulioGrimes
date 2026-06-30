import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import LottieLoop from './motion/LottieLoop';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

export default function Hero({ isReady }) {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const webSvgRef = useRef(null);

  useEffect(() => {
    if (!isReady) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    const ctx = gsap.context(() => {
      // ─── Title reveal line by line ───
      const lines = titleRef.current.querySelectorAll('.hero__line');
      if (prefersReduced) {
        gsap.set(lines, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(lines,
          { y: 80, opacity: 0, rotateX: 40 },
          {
            y: 0, opacity: 1, rotateX: 0,
            duration: 0.9,
            ease: 'expo.out',
            stagger: 0.15,
            delay: 0.2,
          }
        );
      }

      // ─── Web SVG draw-in ───
      const webLines = webSvgRef.current?.querySelectorAll('.hero-web-line');
      if (webLines?.length && !prefersReduced) {
        webLines.forEach((line) => {
          const length = line.getTotalLength();
          gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        });
        gsap.to(webLines, {
          strokeDashoffset: 0,
          duration: 2,
          stagger: 0.06,
          ease: 'power2.inOut',
          delay: 0.4,
        });
      }

      // ─── Parallax on scroll ───
      if (!prefersReduced) {
        gsap.to('.hero__title-wrapper', {
          yPercent: -30,
          opacity: 0.3,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // ─── Scroll indicator bounce ───
      gsap.to('.hero__scroll-hint', {
        y: 10,
        duration: 1.2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }, section);

    return () => ctx.revert();
  }, [isReady]);

  // Generate web pattern for the SVG
  const webLines = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i * 22.5 * Math.PI) / 180;
    const x2 = 500 + Math.cos(angle) * 500;
    const y2 = 500 + Math.sin(angle) * 500;
    webLines.push(
      <line key={`r-${i}`} className="hero-web-line" x1="500" y1="500" x2={x2} y2={y2}
        stroke="rgba(216,31,38,0.12)" strokeWidth="0.6" />
    );
  }
  for (const r of [80, 160, 240, 320, 400]) {
    webLines.push(
      <circle key={`c-${r}`} className="hero-web-line" cx="500" cy="500" r={r}
        stroke="rgba(216,31,38,0.07)" strokeWidth="0.5" fill="none" />
    );
  }
  // Spiral arcs
  for (let ring = 0; ring < 4; ring++) {
    const r = 80 + ring * 80;
    for (let i = 0; i < 16; i++) {
      const a1 = i * 22.5;
      const a2 = (i + 1) * 22.5;
      const x1 = 500 + r * Math.cos((a1 * Math.PI) / 180);
      const y1 = 500 + r * Math.sin((a1 * Math.PI) / 180);
      const x2 = 500 + r * Math.cos((a2 * Math.PI) / 180);
      const y2 = 500 + r * Math.sin((a2 * Math.PI) / 180);
      webLines.push(
        <path key={`a-${ring}-${i}`} className="hero-web-line"
          d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
          stroke="rgba(95,168,255,0.06)" strokeWidth="0.4" fill="none" />
      );
    }
  }

  return (
    <section id="hero" className="section halftone" ref={sectionRef}>
      <div className="mesh-gradient" />

      {/* Background web */}
      <svg ref={webSvgRef} className="hero__web-svg" viewBox="0 0 1000 1000"
        fill="none" xmlns="http://www.w3.org/2000/svg">
        {webLines}
      </svg>

      {/* Title */}
      <div className="hero__title-wrapper" ref={titleRef}>
        <div className="hero__lottie-badge hero__line">
          <LottieLoop 
            src={copy.lottie.hero}
            fallbackUrl={copy.lottie.heroFallbackUrl}
            className="hero__badge-animation"
          />
        </div>
        <h1 className="hero__title">
          <span className="hero__line">{copy.hero.line1}</span>
          <span className="hero__line">{copy.hero.line2}</span>
          <span className="hero__line hero__line--accent">{copy.hero.line3}</span>
        </h1>
      </div>

      {/* Scroll hint */}
      <div className="hero__scroll-hint" aria-hidden="true">
        <div className="hero__scroll-line" />
        <span>{copy.hero.scrollHint}</span>
      </div>
    </section>
  );
}
