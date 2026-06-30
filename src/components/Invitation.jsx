import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import LottieLoop from './motion/LottieLoop';
import './Invitation.css';

gsap.registerPlugin(ScrollTrigger);

export default function Invitation() {
  const sectionRef = useRef(null);
  const ticketRef = useRef(null);
  const stampRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(ticketRef.current, { opacity: 1, y: 0 });
        gsap.set(stampRef.current, { opacity: 1, scale: 1, rotation: 0 });
        return;
      }

      // Ticket slides in + prints
      gsap.fromTo(ticketRef.current,
        { y: 60, opacity: 0, scale: 0.92 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 65%',
            toggleActions: 'play none none none',
            once: true,
          },
        }
      );

      // Stamp animation — springs in with rotation
      gsap.fromTo(stampRef.current,
        { scale: 3, opacity: 0, rotation: -25 },
        {
          scale: 1,
          opacity: 1,
          rotation: -6,
          duration: 0.5,
          ease: 'back.out(3)',
          scrollTrigger: {
            trigger: section,
            start: 'top 55%',
            toggleActions: 'play none none none',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="invitation" className="section halftone--light" ref={sectionRef}>
      <div className="content-wrapper">
        <div className="ticket" ref={ticketRef}>
          {/* Perforations */}
          <div className="ticket__perf ticket__perf--left" />
          <div className="ticket__perf ticket__perf--right" />

          <div className="ticket__body">
            {/* Left: movie info */}
            <div className="ticket__main">
              <div className="ticket__header">
                <span className="ticket__label">CINEMA TICKET</span>
                <span className="ticket__serial">{copy.ticket.serial}</span>
              </div>

              <h2 className="ticket__movie">{copy.ticket.movie}</h2>
              <p className="ticket__subtitle">{copy.ticket.subtitle}</p>

              <div className="ticket__details">
                <div className="ticket__detail">
                  <span className="ticket__detail-label">FECHA</span>
                  <span className="ticket__detail-value">{copy.ticket.date}</span>
                </div>
                <div className="ticket__detail">
                  <span className="ticket__detail-label">HORA</span>
                  <span className="ticket__detail-value">{copy.ticket.time}</span>
                </div>
                <div className="ticket__detail">
                  <span className="ticket__detail-label">LUGAR</span>
                  <span className="ticket__detail-value">{copy.ticket.place}</span>
                </div>
              </div>
            </div>

            {/* Right: stub */}
            <div className="ticket__stub">
              <div className="ticket__admit">{copy.ticket.admit}</div>
              <div className="ticket__barcode">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className="ticket__bar"
                    style={{ height: `${16 + Math.random() * 24}px` }}
                  />
                ))}
              </div>
              <div className="ticket__spider">
                <LottieLoop 
                  src={copy.lottie.ticket}
                  fallbackUrl={copy.lottie.ticketFallbackUrl}
                  className="ticket__lottie-anim"
                />
              </div>
            </div>
          </div>

          {/* Date stamp */}
          <div className="ticket__stamp" ref={stampRef}>
            <span>31</span>
            <small>JUL</small>
          </div>
        </div>
      </div>
    </section>
  );
}
