import { useEffect, useMemo, useRef, useState } from 'react';
import './InteractiveWeb.css';

/**
 * Classic Corner Orb-Webs (Capa 2)
 * ---------------------------------
 * A clean-but-slightly-imperfect spider web in each top corner. The hub (where
 * the radial threads converge) sits a little IN from the corner and is tied back
 * to the two walls by bold anchor threads — just like a real corner cobweb.
 * Capture rings bow gently toward the hub; a few loose strands dangle for life.
 *
 * Desktop → every ring vertex is a spring-mass node; the cursor disturbs nearby
 *           silk and it snaps back elastically. Pure rAF physics.
 * Mobile  → static silk (no loop, no listeners).
 *
 * A resident red spider patrols the right-corner web via SMIL <animateMotion>.
 */

const SIZE = 220;
const SPOKES = 11;
const RING_FRACS = [0.12, 0.22, 0.33, 0.45, 0.57, 0.7, 0.84, 0.99];
const RINGS = RING_FRACS.length;
const SAG = 0.13; // how far each capture ring bows toward the hub
const HUB_OFFSET = 44; // how far the hub is pulled in from the corner
const FAN_TOP = 0.55; // widen the fan past the top wall so the web wraps fuller
const FAN_SIDE = 0.45; // widen the fan past the side wall
const ANGLE_JITTER = 0.04; // mild radial irregularity
const RADIUS_JITTER = 0.06; // mild spiral irregularity

// Deterministic PRNG so the irregularity is stable across renders.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGeometry(side, seed) {
  const rand = mulberry32(seed);
  const corner = { x: side === 'left' ? 0 : SIZE, y: 0 };
  const hub = { x: side === 'left' ? HUB_OFFSET : SIZE - HUB_OFFSET, y: HUB_OFFSET };
  // Fan spans wider than the 90° quarter so the web wraps fully around the hub
  // and reaches both walls — making it read as a complete web, not a slice.
  const aStart = side === 'left' ? -FAN_TOP : Math.PI + FAN_TOP;
  const aEnd = side === 'left' ? Math.PI / 2 + FAN_SIDE : Math.PI / 2 - FAN_SIDE;

  const angles = Array.from({ length: SPOKES }, (_, s) => {
    const base = aStart + (aEnd - aStart) * (s / (SPOKES - 1));
    if (s === 0 || s === SPOKES - 1) return base;
    return base + (rand() - 0.5) * ANGLE_JITTER;
  });

  const radii = RING_FRACS.map((f) => f * SIZE);
  const vertices = radii.map((r) =>
    angles.map((ang) => {
      const rr = r * (1 + (rand() - 0.5) * RADIUS_JITTER);
      return { x: hub.x + Math.cos(ang) * rr, y: hub.y + Math.sin(ang) * rr };
    }),
  );

  // Bold anchor threads tying the hub back to the corner + both walls.
  const anchors = [
    `M ${hub.x} ${hub.y} L ${corner.x} ${corner.y}`,
    `M ${hub.x} ${hub.y} L ${hub.x} 0`,
    `M ${hub.x} ${hub.y} L ${corner.x} ${hub.y}`,
  ];

  // A few loose dangling strands for a touch of disorder.
  const loose = [];
  for (let i = 0; i < 3; i++) {
    const s = 1 + Math.floor(rand() * (SPOKES - 2));
    const v = vertices[RINGS - 1][s];
    const dx = v.x - hub.x;
    const dy = v.y - hub.y;
    const len = Math.hypot(dx, dy) || 1;
    const reach = 16 + rand() * 22;
    const end = { x: v.x + (dx / len) * reach * 0.3, y: v.y + reach };
    const ctrl = { x: v.x + (rand() - 0.5) * 9, y: v.y + reach * 0.55 };
    loose.push({
      d: `M ${v.x.toFixed(1)} ${v.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      tip: end,
    });
  }

  return { anchor: hub, corner, radii, vertices, anchors, loose };
}

// Control point for a capture ring segment, bowed inward toward the hub.
function sagControl(a, b, hub, sag) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = mx - hub.x;
  const dy = my - hub.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: mx - (dx / len) * sag, y: my - (dy / len) * sag };
}

function spokePath(geo, getVertex) {
  const a = geo.anchor;
  let d = `M ${a.x.toFixed(2)} ${a.y.toFixed(2)}`;
  for (let r = 0; r < RINGS; r++) {
    const v = getVertex(r);
    d += ` L ${v.x.toFixed(2)} ${v.y.toFixed(2)}`;
  }
  return d;
}

function ringPath(geo, r, getVertex) {
  const sag = geo.radii[r] * SAG;
  const p0 = getVertex(0);
  let d = `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)}`;
  for (let s = 1; s < SPOKES; s++) {
    const a = getVertex(s - 1);
    const b = getVertex(s);
    const c = sagControl(a, b, geo.anchor, sag);
    d += ` Q ${c.x.toFixed(2)} ${c.y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }
  return d;
}

function staticPaths(geo) {
  const spokes = Array.from({ length: SPOKES }, (_, s) =>
    spokePath(geo, (r) => geo.vertices[r][s]),
  );
  const rings = Array.from({ length: RINGS }, (_, r) =>
    ringPath(geo, r, (s) => geo.vertices[r][s]),
  );
  return { spokes, rings };
}

// Smooth patrol loop around the hub (out along an arc, back along an inner arc).
function patrolPath(hub, side) {
  const a0 = side === 'left' ? 0 : Math.PI;
  const a1 = Math.PI / 2;
  const angAt = (t) => a0 + (a1 - a0) * (0.16 + 0.68 * t);
  const outerR = SIZE * 0.72;
  const innerR = SIZE * 0.48;
  const N = 6;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const a = angAt(i / N);
    pts.push({ x: hub.x + Math.cos(a) * outerR, y: hub.y + Math.sin(a) * outerR });
  }
  for (let i = N; i >= 0; i--) {
    const a = angAt(i / N);
    pts.push({ x: hub.x + Math.cos(a) * innerR, y: hub.y + Math.sin(a) * innerR });
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
  return { d: d + ' Z', start: pts[0] };
}

export default function InteractiveWeb() {
  const leftGeo = useMemo(() => buildGeometry('left', 1337), []);
  const rightGeo = useMemo(() => buildGeometry('right', 7331), []);
  const leftPaths = useMemo(() => staticPaths(leftGeo), [leftGeo]);
  const rightPaths = useMemo(() => staticPaths(rightGeo), [rightGeo]);
  const patrol = useMemo(() => patrolPath(rightGeo.anchor, 'right'), [rightGeo]);

  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const refs = {
    left: { svg: useRef(null), spokes: useRef([]), rings: useRef([]), geo: leftGeo },
    right: { svg: useRef(null), spokes: useRef([]), rings: useRef([]), geo: rightGeo },
  };

  useEffect(() => {
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return; // static silk on touch / reduced motion — no loop, no listeners
    }

    const instances = ['left', 'right']
      .map((side) => {
        const r = refs[side];
        if (!r.svg.current) return null;
        const verts = r.geo.vertices.map((ring, ri) =>
          ring.map((p) => ({
            bx: p.x,
            by: p.y,
            x: p.x,
            y: p.y,
            vx: 0,
            vy: 0,
            mobility: (ri + 1) / RINGS, // outer silk gives more than inner
          })),
        );
        return {
          geo: r.geo,
          svgEl: r.svg.current,
          spokeEls: r.spokes.current,
          ringEls: r.rings.current,
          verts,
          rect: null,
          scale: 1,
        };
      })
      .filter(Boolean);

    const measure = () => {
      for (const inst of instances) {
        inst.rect = inst.svgEl.getBoundingClientRect();
        inst.scale = SIZE / (inst.rect.width || SIZE);
      }
    };
    measure();

    let mx = -9999;
    let my = -9999;
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const onWindowOut = (e) => {
      if (!e.relatedTarget) {
        mx = -9999;
        my = -9999;
      }
    };

    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseout', onWindowOut, { passive: true });

    const K = 0.09; // spring stiffness
    const DAMP = 0.8; // velocity damping → elastic overshoot on release
    const R = 150; // disturbance radius (local units)
    const PULL = 1.4; // how strongly silk reaches toward the cursor

    const render = (inst) => {
      const { geo, verts, spokeEls, ringEls } = inst;
      for (let s = 0; s < SPOKES; s++) {
        if (spokeEls[s]) spokeEls[s].setAttribute('d', spokePath(geo, (r) => verts[r][s]));
      }
      for (let r = 0; r < RINGS; r++) {
        if (ringEls[r]) ringEls[r].setAttribute('d', ringPath(geo, r, (s) => verts[r][s]));
      }
    };

    let raf;
    const tick = () => {
      for (const inst of instances) {
        const lx = inst.rect ? (mx - inst.rect.left) * inst.scale : -9999;
        const ly = inst.rect ? (my - inst.rect.top) * inst.scale : -9999;
        for (let r = 0; r < RINGS; r++) {
          for (let s = 0; s < SPOKES; s++) {
            const v = inst.verts[r][s];
            v.vx += (v.bx - v.x) * K;
            v.vy += (v.by - v.y) * K;
            const dx = lx - v.x;
            const dy = ly - v.y;
            const dist = Math.hypot(dx, dy);
            if (dist < R) {
              const f = (1 - dist / R) * PULL * v.mobility;
              v.vx += (dx / (dist || 1)) * f;
              v.vy += (dy / (dist || 1)) * f;
            }
            v.vx *= DAMP;
            v.vy *= DAMP;
            v.x += v.vx;
            v.y += v.vy;
          }
        }
        render(inst);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseout', onWindowOut);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderWeb = (side, geo, paths) => {
    const r = refs[side];
    const gradId = `web-grad-${side}`;
    const glowId = `web-glow-${side}`;

    return (
      <svg
        ref={r.svg}
        className={`corner-web corner-web--${side}`}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
            <stop offset="55%" stopColor="#9FB6D6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#D81F26" stopOpacity="0.5" />
          </linearGradient>
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="0.9" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className="web-threads" stroke={`url(#${gradId})`} filter={`url(#${glowId})`}>
          {/* Loose strands (subtle disorder) */}
          {geo.loose.map((l, i) => (
            <path key={`loose-${i}`} className="web-loose" d={l.d} />
          ))}
          {/* Capture rings */}
          {paths.rings.map((d, i) => (
            <path
              key={`ring-${i}`}
              ref={(el) => {
                r.rings.current[i] = el;
              }}
              d={d}
              className={`web-ring${i === RINGS - 1 ? ' web-ring--frame' : ''}`}
            />
          ))}
          {/* Radial spokes */}
          {paths.spokes.map((d, i) => (
            <path
              key={`spoke-${i}`}
              ref={(el) => {
                r.spokes.current[i] = el;
              }}
              d={d}
              className="web-spoke"
            />
          ))}
          {/* Anchor threads tying the hub to the corner */}
          {geo.anchors.map((d, i) => (
            <path key={`anchor-${i}`} className="web-anchor" d={d} />
          ))}
        </g>

        {geo.loose.map((l, i) => (
          <circle
            key={`droplet-${i}`}
            className="web-droplet"
            cx={l.tip.x.toFixed(1)}
            cy={l.tip.y.toFixed(1)}
            r="1.2"
          />
        ))}

        {/* Resident spider patrolling its web */}
        {side === 'right' && (
          <g
            className="web-spider"
            transform={
              reduced ? `translate(${patrol.start.x} ${patrol.start.y})` : undefined
            }
            aria-hidden="true"
          >
            <g transform="scale(0.82)">
              <g className="web-spider__body">
                {[
                  'M2 -2 C -2 -8 -6 -10 -10 -9',
                  'M3 -1 C 0 -6 3 -9 4 -13',
                  'M0 -2 C -4 -6 -8 -7 -12 -5',
                  'M-3 -2 C -8 -5 -12 -4 -15 -1',
                  'M2 2 C -2 8 -6 10 -10 9',
                  'M3 1 C 0 6 3 9 4 13',
                  'M0 2 C -4 6 -8 7 -12 5',
                  'M-3 2 C -8 5 -12 4 -15 1',
                ].map((d, i) => (
                  <path key={`leg-${i}`} className="web-spider__leg" d={d} />
                ))}
                <ellipse className="web-spider__abdomen" cx="-3" cy="0" rx="7" ry="5.5" />
                <ellipse className="web-spider__head" cx="5" cy="0" rx="4" ry="4" />
                <circle className="web-spider__eye" cx="6.6" cy="-1.4" r="0.8" />
                <circle className="web-spider__eye" cx="6.6" cy="1.4" r="0.8" />
              </g>
            </g>
            {!reduced && (
              <animateMotion
                dur="26s"
                repeatCount="indefinite"
                rotate="auto"
                calcMode="linear"
                keyTimes="0; 0.3; 0.42; 0.72; 0.84; 1"
                keyPoints="0; 0.45; 0.45; 0.9; 0.9; 1"
                path={patrol.d}
              />
            )}
          </g>
        )}
      </svg>
    );
  };

  return (
    <>
      {renderWeb('left', leftGeo, leftPaths)}
      {renderWeb('right', rightGeo, rightPaths)}
    </>
  );
}
