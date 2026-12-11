'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import type { HeroLines } from '@/data/servicePages/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins, SplitText } from '@/lib/gsap-register';
import { ServiceBreadcrumb } from './ServiceBreadcrumb';
import { useOpenLeadModal } from './leadModalContext';
import './service-hero.css';

const LINE_CLASS = ['', 'service-hero__line--outline', 'service-hero__line--accent'];

/** Waits for the site preloader (or a short fallback) before the intro plays. */
function useIntroReady(reducedMotion: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reducedMotion) { setReady(true); return; }
    let timer: number | undefined;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      window.removeEventListener('leadsgrow:preloaderComplete', start);
      if (timer !== undefined) window.clearTimeout(timer);
      setReady(true);
    };
    let preloaded = false;
    try { preloaded = sessionStorage.getItem('lg-preloaded') === 'true'; } catch { /* use the timed fallback */ }
    if (preloaded) start();
    else {
      window.addEventListener('leadsgrow:preloaderComplete', start, { once: true });
      timer = window.setTimeout(start, 600);
    }
    return () => {
      window.removeEventListener('leadsgrow:preloaderComplete', start);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [reducedMotion]);
  return ready;
}

/**
 * The one hero layout every service page uses:
 * left: breadcrumb, a three-line headline (plain / outline / green), paragraph, CTA;
 * right: the page's own animated visual.
 */
export function ServicePageHero({
  id,
  service,
  lines,
  text,
  visual,
  visualClassName = '',
  ctaLabel = 'Get Free Consultation',
}: {
  /** id for the <h1>; the section is labelled by it. */
  id: string;
  /** Service name, shown in the breadcrumb and preselected in the lead form. */
  service: string;
  lines: HeroLines;
  text: string;
  visual: ReactNode;
  /** Extra class on the visual box, e.g. to give a tall artwork more room on phones. */
  visualClassName?: string;
  ctaLabel?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const breadcrumbRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<HTMLSpanElement[]>([]);
  const textRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const introReady = useIntroReady(reducedMotion);
  const openLeadModal = useOpenLeadModal();

  useGSAP(() => {
    registerGsapPlugins();
    const breadcrumb = breadcrumbRef.current;
    const paragraph = textRef.current;
    const actions = actionsRef.current;
    const lineEls = lineRefs.current.filter(Boolean);
    if (!breadcrumb || !paragraph || !actions || lineEls.length !== 3 || !introReady || reducedMotion) return;

    const splits = lineEls.map((line) => new SplitText(line, { type: 'words', mask: 'words' }));
    // Split words no longer inherit the clipped gradient, so paint it on each word of the green line.
    const accentWords = [...lineEls[2].querySelectorAll<HTMLElement>('[aria-hidden="true"] > div')];
    accentWords.forEach((word) => {
      word.style.backgroundImage = 'linear-gradient(90deg, #22C55E 0%, #16A34A 100%)';
      word.style.backgroundSize = '200% 100%';
      word.style.backgroundPosition = '100% 0%';
      word.style.backgroundClip = 'text';
      word.style.webkitBackgroundClip = 'text';
      word.style.color = 'transparent';
    });

    const intro = gsap.timeline();
    intro.fromTo(breadcrumb, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, 0);
    splits.forEach((split, index) => intro.fromTo(split.words,
      { yPercent: 100, rotationX: 40, transformOrigin: '50% 100%' },
      { yPercent: 0, rotationX: 0, duration: 0.85, stagger: 0.09, ease: 'expo.out' },
      0.25 + index * 0.12));
    intro.to(lineEls[1], { webkitTextFillColor: '#FFFFFF', duration: 0.2, ease: 'power1.out' }, 1.35);
    intro.to(lineEls[1], { webkitTextFillColor: 'transparent', duration: 0.2, ease: 'power1.out' }, 1.55);
    if (accentWords.length) intro.fromTo(accentWords, { backgroundPosition: '100% 0%' }, { backgroundPosition: '0% 0%', duration: 0.55, ease: 'power2.out' }, 1.45);
    intro.fromTo([paragraph, actions], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'expo.out' }, 1.6);

    return () => splits.forEach((split) => split.revert());
  }, { scope: sectionRef, dependencies: [introReady, reducedMotion], revertOnUpdate: true });

  return (
    <section ref={sectionRef} aria-labelledby={id} className="service-hero">
      <div aria-hidden="true" className="service-hero__glow" />
      <div className="site-container service-hero__grid">
        <div className="service-hero__copy">
          <div ref={breadcrumbRef}>
            <ServiceBreadcrumb current={service} />
          </div>
          <h1 id={id} className="service-hero__title">
            {lines.map((line, index) => (
              <Fragment key={index}>
                {index > 0 && ' '}
                <span
                  ref={(node) => { if (node) lineRefs.current[index] = node; }}
                  className={`service-hero__line ${LINE_CLASS[index]}`}
                >
                  {line}
                </span>
              </Fragment>
            ))}
          </h1>
          <p ref={textRef} className="service-hero__text">{text}</p>
          <div ref={actionsRef} className="service-hero__actions">
            <button type="button" className="service-hero__cta" onClick={() => openLeadModal(service, 'service-hero')}>
              {ctaLabel}
              <ArrowRight aria-hidden="true" className="size-[18px]" strokeWidth={2.4} />
            </button>
          </div>
        </div>
        <div className={`service-hero__visual ${visualClassName}`.trim()}>{visual}</div>
      </div>
    </section>
  );
}
