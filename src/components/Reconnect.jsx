import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import './Reconnect.css';

gsap.registerPlugin(ScrollTrigger);

export default function Reconnect() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    const lines = section.querySelectorAll('.reconnect__line');

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(lines, { opacity: 1, y: 0 });
        return;
      }

      lines.forEach((line, i) => {
        gsap.fromTo(line,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: line,
              start: 'top 85%',
              toggleActions: 'play none none none',
              once: true,
            },
            delay: i * 0.05,
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="reconnect" className="section vignette" ref={sectionRef}>
      <div className="content-wrapper reconnect__content">
        {copy.reconnect.lines.map((line, i) => (
          <p key={i} className="reconnect__line">
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
