import { useState, useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import RiveButton from './motion/RiveButton';
import './Rsvp.css';

gsap.registerPlugin(ScrollTrigger);

export default function Rsvp() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;

    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      const els = section.querySelectorAll('.rsvp__animate');
      gsap.fromTo(els,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'expo.out',
          stagger: 0.12,
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            toggleActions: 'play none none none',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  // ── Confetti / Web-shot ──
  const fireConfetti = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#D81F26', '#FF3D45', '#5FA8FF', '#F5F4F7', '#9E141A', '#FFD700'];

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 60,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 16,
        vy: -Math.random() * 18 - 4,
        size: Math.random() * 8 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.35 + Math.random() * 0.15,
        opacity: 1,
        shape: Math.random() > 0.5 ? 'rect' : 'circle',
      });
    }

    let frame = 0;
    const maxFrames = 90;

    function animate() {
      if (frame > maxFrames) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.98;
        p.rotation += p.rotationSpeed;
        p.opacity = Math.max(0, 1 - frame / maxFrames);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      frame++;
      requestAnimationFrame(animate);
    }

    animate();
  }, []);

  const handleYes = () => {
    setConfirmed(true);

    // Haptic
    if (navigator.vibrate) navigator.vibrate(100);

    // Confetti
    fireConfetti();

    // Open WhatsApp after a brief celebration
    setTimeout(() => {
      const msg = encodeURIComponent(copy.whatsapp.messageYes);
      window.open(`https://wa.me/${copy.whatsapp.number}?text=${msg}`, '_blank');
    }, 1800);
  };

  const handleTalk = () => {
    const msg = encodeURIComponent(copy.whatsapp.messageTalk);
    window.open(`https://wa.me/${copy.whatsapp.number}?text=${msg}`, '_blank');
  };

  return (
    <section id="rsvp" className="section halftone" ref={sectionRef}>
      <div className="mesh-gradient" />
      <canvas ref={canvasRef} className="rsvp__confetti" aria-hidden="true" />

      <div className="content-wrapper rsvp__content">
        {!confirmed ? (
          <>
            <h2 className="rsvp__question rsvp__animate">{copy.rsvp.question}</h2>
            <p className="rsvp__sub rsvp__animate">{copy.rsvp.sub}</p>

            <div className="rsvp__actions rsvp__animate">
              <RiveButton
                label={copy.rsvp.primary}
                onConfirm={handleYes}
                confirmed={confirmed}
              />
              <button className="btn btn--secondary" onClick={handleTalk}>
                {copy.rsvp.secondary}
              </button>
            </div>
          </>
        ) : (
          <div className="rsvp__confirmed">
            <div className="rsvp__emoji">🍿</div>
            <h2 className="rsvp__question">{copy.rsvp.confirmation}</h2>
          </div>
        )}
      </div>
    </section>
  );
}
