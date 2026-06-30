import { useEffect, useRef, useState, useCallback } from 'react';
import './SpiderCursor.css';

/**
 * Capa 3 — Pieza estrella interactiva (solo desktop).
 * Araña en canvas que sigue al cursor: idle → tracking → pounce → retreat.
 *
 * En dispositivos táctiles NO se monta nada: ni canvas, ni listeners, ni
 * requestAnimationFrame. En móvil la presencia de araña la aporta la telaraña
 * de esquina (InteractiveWeb), que es estática y no consume batería.
 */

const STATES = {
  IDLE: 'idle',
  TRACKING: 'tracking',
  POUNCE: 'pounce',
  RETREAT: 'retreat',
};

// Detect once, synchronously, so we never set up the loop on touch devices.
const isUnsupported = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

export default function SpiderCursor() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [disabled] = useState(isUnsupported);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const spider = animRef.current;
    if (!spider) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.clearRect(0, 0, width, height);

    const { x, y, legPhase, state, targetX, targetY, scale } = spider;

    ctx.save();
    ctx.translate(x, y);

    // Face toward target
    const angle = Math.atan2(targetY - y, targetX - x);
    ctx.rotate(angle + Math.PI / 2);
    ctx.scale(scale, scale);

    // Glow based on state
    const glowAlpha = state === STATES.POUNCE ? 0.6 : state === STATES.TRACKING ? 0.3 : 0.15;
    ctx.shadowColor = `rgba(216, 31, 38, ${glowAlpha})`;
    ctx.shadowBlur = state === STATES.POUNCE ? 25 : 12;

    // Body
    ctx.fillStyle = '#1A1A22';
    ctx.strokeStyle = 'rgba(216, 31, 38, 0.7)';
    ctx.lineWidth = 1;

    // Abdomen
    ctx.beginPath();
    ctx.ellipse(0, 4, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cephalothorax
    ctx.beginPath();
    ctx.ellipse(0, -5, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spider mark on abdomen
    ctx.fillStyle = 'rgba(216, 31, 38, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(-2, 4);
    ctx.lineTo(0, 7);
    ctx.lineTo(2, 4);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = state === STATES.POUNCE ? '#FF3D45' : '#D81F26';
    ctx.beginPath();
    ctx.arc(-2, -7, 1.2, 0, Math.PI * 2);
    ctx.arc(2, -7, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Legs (4 pairs)
    ctx.strokeStyle = 'rgba(216, 31, 38, 0.6)';
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';

    const legPairs = [
      { baseY: -4, spread: 0.4, len1: 10, len2: 12 },
      { baseY: -1, spread: 0.6, len1: 12, len2: 14 },
      { baseY: 2, spread: 0.7, len1: 11, len2: 13 },
      { baseY: 5, spread: 0.5, len1: 9, len2: 11 },
    ];

    legPairs.forEach((leg, i) => {
      const wave = Math.sin(legPhase + i * 0.8) * 3;
      const speedMultiplier = state === STATES.POUNCE ? 2 : 1;

      [-1, 1].forEach((side) => {
        const jointX = side * (leg.len1 + wave * speedMultiplier * 0.3);
        const jointY = leg.baseY - 4;
        const tipX = side * (leg.len1 + leg.len2 * 0.7 + wave * speedMultiplier * 0.5);
        const tipY = leg.baseY + 3 + Math.abs(wave) * 0.4;

        ctx.beginPath();
        ctx.moveTo(side * 3, leg.baseY);
        ctx.lineTo(jointX, jointY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
      });
    });

    // Drag-line web thread when settled
    if (state === STATES.IDLE || state === STATES.TRACKING) {
      ctx.strokeStyle = 'rgba(216, 31, 38, 0.12)';
      ctx.lineWidth = 0.5;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, -60 - Math.sin(legPhase * 0.5) * 5);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }, []);

  useEffect(() => {
    if (disabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const spider = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      targetX: window.innerWidth / 2,
      targetY: window.innerHeight / 2,
      vx: 0,
      vy: 0,
      legPhase: 0,
      state: STATES.IDLE,
      scale: 1,
      pounceTimer: 0,
    };
    animRef.current = spider;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onMouseMove = (e) => {
      spider.targetX = e.clientX;
      spider.targetY = e.clientY;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let raf;
    const loop = () => {
      const dx = spider.targetX - spider.x;
      const dy = spider.targetY - spider.y;
      const dist = Math.hypot(dx, dy);

      // State machine
      if (dist > 150) {
        spider.state = STATES.TRACKING;
      } else if (dist < 10 && spider.state !== STATES.RETREAT) {
        spider.state = STATES.IDLE;
      } else if (
        dist < 40 &&
        spider.state !== STATES.POUNCE &&
        spider.state !== STATES.RETREAT &&
        spider.state !== STATES.IDLE
      ) {
        spider.state = STATES.POUNCE;
        spider.pounceTimer = 20;
      }

      switch (spider.state) {
        case STATES.IDLE:
          spider.x += Math.sin(Date.now() * 0.002) * 0.15;
          spider.y += Math.cos(Date.now() * 0.0023) * 0.1;
          spider.legPhase += 0.02;
          spider.scale += (1 - spider.scale) * 0.1;
          break;

        case STATES.TRACKING: {
          const speedMultiplier = dist > 350 ? 0.085 : 0.06;
          spider.x += dx * speedMultiplier;
          spider.y += dy * speedMultiplier;
          spider.legPhase += dist * 0.0025 + 0.06;
          spider.scale += (1 - spider.scale) * 0.1;
          break;
        }

        case STATES.POUNCE:
          spider.x += dx * 0.16;
          spider.y += dy * 0.16;
          spider.legPhase += 0.25;
          spider.scale += (1.25 - spider.scale) * 0.15;
          spider.pounceTimer--;
          if (spider.pounceTimer <= 0) {
            spider.state = STATES.RETREAT;
          }
          break;

        case STATES.RETREAT:
          spider.x += dx * -0.04;
          spider.y += dy * -0.04;
          spider.legPhase += 0.06;
          spider.scale += (0.85 - spider.scale) * 0.1;
          if (dist > 120) {
            spider.state = STATES.TRACKING;
          } else if (dist < 15) {
            spider.state = STATES.IDLE;
          }
          break;
      }

      spider.x = Math.max(20, Math.min(window.innerWidth - 20, spider.x));
      spider.y = Math.max(30, Math.min(window.innerHeight - 20, spider.y));

      draw();
      raf = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(raf);
    };
  }, [disabled, draw]);

  if (disabled) return null;

  return <canvas ref={canvasRef} className="spider-cursor-canvas" aria-hidden="true" />;
}
