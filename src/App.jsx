import { useState, lazy, Suspense } from 'react';
import { useLenis } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useReducedMotion';

import Preloader from './components/Preloader';
import Hero from './components/Hero';
import Reconnect from './components/Reconnect';
import VideoSection from './components/VideoSection';
import Invitation from './components/Invitation';
import Rsvp from './components/Rsvp';
import Closing from './components/Closing';
import ScrollThread from './components/ui/ScrollThread';
import InteractiveWeb from './components/ui/InteractiveWeb';

// Capa 3 — Lazy-loaded interactive spider (fuera de la ruta crítica)
const SpiderCursor = lazy(() => import('./components/motion/SpiderCursor'));

import './styles/global.css';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  useLenis();
  useReducedMotion();

  return (
    <>
      {/* Preloader */}
      {!loaded && <Preloader onComplete={() => setLoaded(true)} />}

      {/* Global overlays */}
      <ScrollThread />
      {loaded && <InteractiveWeb />}

      {/* Capa 3: Interactive spider — lazy loaded after preloader */}
      {loaded && (
        <Suspense fallback={null}>
          <SpiderCursor />
        </Suspense>
      )}

      {/* Grain overlay (lives on body via CSS .grain) */}
      <div className="grain" aria-hidden="true" />

      {/* ── 7 Sections ── */}
      <main>
        <Hero isReady={loaded} />
        <Reconnect />
        <VideoSection />
        <Invitation />
        <Rsvp />
        <Closing />
      </main>
    </>
  );
}
