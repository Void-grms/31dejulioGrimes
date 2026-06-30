import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import './VideoSection.css';

gsap.registerPlugin(ScrollTrigger);

export default function VideoSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasVideo, setHasVideo] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;

    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      gsap.fromTo(frameRef.current,
        { scale: 0.85, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: 'expo.out',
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

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleVideoError = () => setHasVideo(false);

  return (
    <section id="video" className={`section ${isPlaying ? 'cinema-mode' : ''}`} ref={sectionRef}>
      <div className="content-wrapper video__wrapper">
        <p className="video__intro">{copy.video.intro}</p>

        <div className="video__frame" ref={frameRef}>
          <div className="video__glow" />
          {hasVideo ? (
            <>
              <video
                ref={videoRef}
                className="video__player"
                playsInline
                preload="metadata"
                onClick={togglePlay}
                onError={handleVideoError}
                onEnded={() => setIsPlaying(false)}
              >
                <source src="/video/VideoMonicaM.mp4" type="video/mp4" />
              </video>

              {!isPlaying && (
                <button className="video__play-btn" onClick={togglePlay} aria-label="Reproducir video">
                  <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                    <circle cx="40" cy="40" r="38" stroke="white" strokeWidth="2" opacity="0.6" />
                    <path d="M32 24L56 40L32 56V24Z" fill="white" />
                  </svg>
                  <span className="video__play-label">{copy.video.cta}</span>
                </button>
              )}
            </>
          ) : (
            <div className="video__fallback">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>Agrega tu video en <code>public/video/</code></p>
              <p className="video__fallback-sub">invitacion.mp4 + poster.jpg</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
