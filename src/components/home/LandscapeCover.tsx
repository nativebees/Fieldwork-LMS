import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMediaQuery } from '../../lib/hooks';
import './landscape-control.css';

const pauseKey = 'fieldwork.landscape.paused';

export function LandscapeCover({ children }: { children: ReactNode }) {
  const coverRef = useRef<HTMLElement>(null);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [visible, setVisible] = useState(() => !document.hidden);
  const [paused, setPaused] = useState(() => {
    try {
      return sessionStorage.getItem(pauseKey) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let onScreen = true;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            update();
          });
    if (coverRef.current) observer?.observe(coverRef.current);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  function toggleMotion() {
    setPaused(!paused);
    try {
      if (paused) sessionStorage.removeItem(pauseKey);
      else sessionStorage.setItem(pauseKey, 'true');
    } catch {
      // The control still works for this view when browser storage is unavailable.
    }
  }

  const label = paused ? 'Resume landscape motion' : 'Pause landscape motion';
  const Icon = paused ? Play : Pause;
  return (
    <section
      ref={coverRef}
      className="field-cover"
      aria-labelledby="field-guide-heading"
      data-landscape-motion={paused || reduceMotion || !visible ? 'paused' : 'playing'}
    >
      {children}
      {!reduceMotion && (
        <button type="button" className="landscape-control" aria-label={label} title={label} onClick={toggleMotion}>
          <Icon size={13} strokeWidth={1.8} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
