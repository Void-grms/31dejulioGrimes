import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import './Closing.css';

gsap.registerPlugin(ScrollTrigger);

export default function Closing() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;

    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      const els = section.querySelectorAll('.closing__animate');
      gsap.fromTo(els,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'expo.out',
          stagger: 0.15,
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            toggleActions: 'play none none none',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="closing" className="section--short" ref={sectionRef}>
      <div className="content-wrapper closing__content">
        <p className="closing__line closing__animate">{copy.closing.line}</p>
        <p className="closing__signature closing__animate">{copy.closing.signature}</p>
      </div>

      <footer className="closing__footer">
        <span>Hecho con 🕸️ y algo de valor</span>
      </footer>
    </section>
  );
}
