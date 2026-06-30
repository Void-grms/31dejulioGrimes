import { useState, useEffect, useRef } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import './LottieLoop.css';

/**
 * Reusable Lottie animation component using dotLottie-react.
 * Safe-guarded by custom fetch pre-validation to avoid player crashes.
 */
export default function LottieLoop({
  src,
  fallbackUrl,
  autoplay = true,
  loop = true,
  speed = 1,
  className = '',
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [animData, setAnimData] = useState(null);
  const dotLottieRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setAnimData(null);

    const validateAndLoad = async () => {
      // 1. Try loading primary local src
      if (src) {
        try {
          const response = await fetch(src);
          const contentType = response.headers.get('content-type') || '';
          
          // Verify status and that the file is actually JSON (not Vite's index.html fallback)
          if (response.ok && contentType.includes('application/json')) {
            const jsonText = await response.text();
            // Test if it parses correctly
            JSON.parse(jsonText);
            
            if (active) {
              setAnimData(jsonText);
              setLoading(false);
              return;
            }
          }
        } catch (e) {
          console.warn(`Primary Lottie source failed to load, trying fallback: ${src}`);
        }
      }

      // 2. Try loading fallbackUrl
      if (fallbackUrl) {
        try {
          const response = await fetch(fallbackUrl);
          const contentType = response.headers.get('content-type') || '';
          
          if (response.ok && contentType.includes('application/json')) {
            const jsonText = await response.text();
            JSON.parse(jsonText);
            
            if (active) {
              setAnimData(jsonText);
              setLoading(false);
              return;
            }
          }
        } catch (e) {
          console.error(`Fallback Lottie source failed to load: ${fallbackUrl}`);
        }
      }

      // 3. If both failed, trigger error state (renders the beautiful SVG fallback)
      if (active) {
        setLoading(false);
        setError(true);
      }
    };

    validateAndLoad();

    return () => {
      active = false;
    };
  }, [src, fallbackUrl]);

  const handleLoad = (dotLottie) => {
    dotLottieRef.current = dotLottie;
  };

  // Speed up animation on hover for micro-interaction
  const handleMouseEnter = () => {
    if (dotLottieRef.current) {
      dotLottieRef.current.setSpeed(speed * 1.3);
    }
  };

  const handleMouseLeave = () => {
    if (dotLottieRef.current) {
      dotLottieRef.current.setSpeed(speed);
    }
  };

  return (
    <div 
      className={`lottie-container ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {loading && (
        <div className="lottie-placeholder" aria-label="Cargando animación">
          {/* Animated spider web wireframe placeholder */}
          <svg className="lottie-placeholder__web" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" stroke="rgba(216,31,38,0.15)" strokeWidth="0.5" fill="none" />
            <circle cx="50" cy="50" r="30" stroke="rgba(216,31,38,0.2)" strokeWidth="0.5" fill="none" />
            <circle cx="50" cy="50" r="15" stroke="rgba(216,31,38,0.3)" strokeWidth="0.5" fill="none" />
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i * 45 * Math.PI) / 180;
              const x2 = 50 + Math.cos(angle) * 45;
              const y2 = 50 + Math.sin(angle) * 45;
              return (
                <line
                  key={i}
                  x1="50" y1="50"
                  x2={x2} y2={y2}
                  stroke="rgba(216,31,38,0.2)"
                  strokeWidth="0.5"
                />
              );
            })}
          </svg>
          <span className="lottie-placeholder__pulse" />
        </div>
      )}

      {error ? (
        <div className="lottie-error">
          <span className="lottie-error__icon">🕷️</span>
        </div>
      ) : (
        animData && (
          <DotLottieReact
            data={animData}
            autoplay={autoplay}
            loop={loop}
            speed={speed}
            dotLottieRefCallback={handleLoad}
            className="lottie-player"
          />
        )
      )}
    </div>
  );
}
