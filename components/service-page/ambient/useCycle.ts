'use client';
import { useEffect, useState } from 'react';
import { useAmbientActive } from './AmbientZone';

export function useCycle(count: number, ms = 1800) {
  const active = useAmbientActive();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active || count < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % count), ms);
    return () => window.clearInterval(t);
  }, [active, count, ms]);
  return i; // use: data-lit={index === i}
}
