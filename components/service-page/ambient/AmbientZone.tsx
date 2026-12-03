'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const AmbientCtx = createContext(false);
export const useAmbientActive = () => useContext(AmbientCtx);

/** Wrap a section: children's ambient CSS runs only while the section is near the viewport. */
export function AmbientZone({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '80px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <AmbientCtx.Provider value={active}>
      <div ref={ref} data-ambient={active ? 'on' : 'off'} className={`amb-zone relative ${className}`}>
        {children}
      </div>
    </AmbientCtx.Provider>
  );
}
