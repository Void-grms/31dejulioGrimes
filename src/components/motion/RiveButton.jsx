import { useRef, useState, useCallback, useEffect } from 'react';
import './RiveButton.css';

/**
 * Capa 3 — Botón RSVP interactivo con máquina de estados visual.
 * Estados: idle → hover → pulse → fire → confirmed
 * 
 * Implementación en canvas puro (no requiere archivo .riv)
 * para entregar la misma experiencia interactiva premium.
 */

const STATES = {
  IDLE: 'idle',
  HOVER: 'hover',
  PULSE: 'pulse',
  FIRE: 'fire',
  CONFIRMED: 'confirmed',
};

export default function RiveButton({ label, onConfirm, confirmed = false }) {
  const canvasRef = useRef(null);
  const btnRef = useRef(null);
  const animRef = useRef({
    state: STATES.IDLE,
    progress: 0,
    ringRadius: 0,
    particles: [],
    webStrands: [],
    glowIntensity: 0,
    pulsePhase: 0,
  });
  const [btnState, setBtnState] = useState(STATES.IDLE);

  // ── Generate web strands radiating from center ──
  const generateWebStrands = useCallback((cx, cy) => {
    const strands = [];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const len = 60 + Math.random() * 80;
      strands.push({
        angle,
        length: len,
        progress: 0,
        speed: 0.03 + Math.random() * 0.03,
        width: 0.5 + Math.random() * 1,
        opacity: 0.3 + Math.random() * 0.4,
      });
    }
    return strands;
  }, []);

  // ── Fire particles burst ──
  const generateFireParticles = useCallback((cx, cy) => {
    const particles = [];
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1 + Math.random() * 4,
        life: 1,
        decay: 0.015 + Math.random() * 0.02,
        color: ['#D81F26', '#FF3D45', '#5FA8FF', '#FFD700', '#F5F4F7'][
          Math.floor(Math.random() * 5)
        ],
        isWeb: Math.random() > 0.6,
      });
    }
    return particles;
  }, []);

  useEffect(() => {
    if (confirmed) {
      setBtnState(STATES.CONFIRMED);
      animRef.current.state = STATES.CONFIRMED;
    }
  }, [confirmed]);

  // ── Canvas animation loop ──
  useEffect(() => {
    const canvas = canvasRef.current;
    const btn = btnRef.current;
    if (!canvas || !btn) return;

    const dpr = window.devicePixelRatio || 1;
    let raf;

    const resize = () => {
      const rect = btn.getBoundingClientRect();
      // Extra padding for effects
      const pad = 100;
      canvas.style.width = `${rect.width + pad * 2}px`;
      canvas.style.height = `${rect.height + pad * 2}px`;
      canvas.style.left = `${-pad}px`;
      canvas.style.top = `${-pad}px`;
      canvas.width = (rect.width + pad * 2) * dpr;
      canvas.height = (rect.height + pad * 2) * dpr;
    };
    resize();

    const loop = () => {
      const rect = btn.getBoundingClientRect();
      const pad = 100;
      const w = rect.width + pad * 2;
      const h = rect.height + pad * 2;
      const cx = w / 2;
      const cy = h / 2;

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const anim = animRef.current;

      // State-specific rendering
      switch (anim.state) {
        case STATES.HOVER:
          // Pulsing glow ring
          anim.pulsePhase += 0.06;
          anim.glowIntensity += (0.6 - anim.glowIntensity) * 0.1;
          const pulseSize = 2 + Math.sin(anim.pulsePhase) * 1.5;

          ctx.strokeStyle = `rgba(216, 31, 38, ${anim.glowIntensity * 0.4})`;
          ctx.lineWidth = pulseSize;
          ctx.beginPath();
          ctx.roundRect(
            pad - 4, pad - 4,
            rect.width + 8, rect.height + 8,
            rect.height / 2 + 4
          );
          ctx.stroke();

          // Tiny floating particles around button
          for (let i = 0; i < 3; i++) {
            const pAngle = anim.pulsePhase * 0.5 + (i * Math.PI * 2) / 3;
            const pDist = rect.width / 2 + 15 + Math.sin(anim.pulsePhase + i) * 5;
            const px = cx + Math.cos(pAngle) * pDist;
            const py = cy + Math.sin(pAngle) * (rect.height / 2 + 10);
            ctx.fillStyle = `rgba(216, 31, 38, ${0.4 + Math.sin(anim.pulsePhase + i) * 0.3})`;
            ctx.beginPath();
            ctx.arc(px, py, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
          break;

        case STATES.FIRE:
          anim.progress += 0.02;

          // Expanding ring
          anim.ringRadius += (Math.max(rect.width, rect.height) - anim.ringRadius) * 0.08;
          ctx.strokeStyle = `rgba(216, 31, 38, ${Math.max(0, 1 - anim.progress)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, anim.ringRadius * 0.5, 0, Math.PI * 2);
          ctx.stroke();

          // Web strands shooting out
          anim.webStrands.forEach((strand) => {
            strand.progress = Math.min(1, strand.progress + strand.speed);
            const endX = cx + Math.cos(strand.angle) * strand.length * strand.progress;
            const endY = cy + Math.sin(strand.angle) * strand.length * strand.progress;

            ctx.strokeStyle = `rgba(216, 31, 38, ${strand.opacity * (1 - anim.progress)})`;
            ctx.lineWidth = strand.width;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(endX, endY);
            ctx.stroke();
          });

          // Particles
          anim.particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08; // gravity
            p.vx *= 0.98;
            p.life -= p.decay;

            if (p.life > 0) {
              ctx.globalAlpha = p.life;
              if (p.isWeb) {
                // Web strand particle
                ctx.strokeStyle = p.color;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3);
                ctx.stroke();
              } else {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.globalAlpha = 1;
            }
          });

          if (anim.progress >= 1) {
            anim.state = STATES.CONFIRMED;
            setBtnState(STATES.CONFIRMED);
          }
          break;

        case STATES.CONFIRMED:
          // Subtle persistent glow
          anim.pulsePhase += 0.02;
          const confirmGlow = 0.15 + Math.sin(anim.pulsePhase) * 0.08;
          ctx.strokeStyle = `rgba(95, 168, 255, ${confirmGlow})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(
            pad - 3, pad - 3,
            rect.width + 6, rect.height + 6,
            rect.height / 2 + 3
          );
          ctx.stroke();
          break;

        default: // IDLE
          anim.glowIntensity += (0 - anim.glowIntensity) * 0.1;
          anim.pulsePhase += 0.02;
          break;
      }

      raf = requestAnimationFrame(loop);
    };

    loop();

    return () => cancelAnimationFrame(raf);
  }, []);

  // ── Event handlers ──
  const handleMouseEnter = () => {
    if (animRef.current.state === STATES.CONFIRMED) return;
    animRef.current.state = STATES.HOVER;
    setBtnState(STATES.HOVER);
  };

  const handleMouseLeave = () => {
    if (animRef.current.state === STATES.CONFIRMED || animRef.current.state === STATES.FIRE) return;
    animRef.current.state = STATES.IDLE;
    setBtnState(STATES.IDLE);
  };

  const handleClick = () => {
    if (animRef.current.state === STATES.CONFIRMED || animRef.current.state === STATES.FIRE) return;

    const btn = btnRef.current;
    const rect = btn?.getBoundingClientRect();
    const pad = 100;
    const cx = (rect?.width || 260) / 2 + pad;
    const cy = (rect?.height || 60) / 2 + pad;

    animRef.current.state = STATES.FIRE;
    animRef.current.progress = 0;
    animRef.current.ringRadius = 0;
    animRef.current.webStrands = generateWebStrands(cx, cy);
    animRef.current.particles = generateFireParticles(cx, cy);
    setBtnState(STATES.FIRE);

    onConfirm?.();
  };

  return (
    <div className="rive-btn-wrapper">
      <canvas ref={canvasRef} className="rive-btn-canvas" aria-hidden="true" />
      <button
        ref={btnRef}
        className={`btn btn--primary rsvp__btn-primary rive-btn rive-btn--${btnState}`}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        disabled={btnState === STATES.CONFIRMED || btnState === STATES.FIRE}
      >
        {btnState === STATES.CONFIRMED ? '🕸️ ¡Nos vemos!' : label}
      </button>
    </div>
  );
}
