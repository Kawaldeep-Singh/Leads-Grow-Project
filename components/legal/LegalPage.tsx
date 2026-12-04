'use client';

import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { HiChevronDown } from 'react-icons/hi2';
import { useGSAP } from '@gsap/react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { registerGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap-register';
import type { LegalDoc, LegalSection } from '@/data/legal/privacy-policy';
import './legal-page.css';

declare global {
  interface Window {
    __lenis?: {
      scrollTo: (
        target: HTMLElement | number,
        options?: { offset?: number; duration?: number; immediate?: boolean; onComplete?: () => void },
      ) => void;
    };
  }
}

function renderLegalText(section: LegalSection) {
  const email = section.text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  if (!email) return section.text;
  const emailStart = section.text.indexOf(email);
  return <>{section.text.slice(0, emailStart)}<a className="legal-email" href={`mailto:${email}`}>{email}</a>{section.text.slice(emailStart + email.length)}</>;
}

export function LegalPage({ title, updated, sections }: Pick<LegalDoc, 'title' | 'updated' | 'sections'>) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(sections[0]?.n ?? '1');
  const [tocOpen, setTocOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const activeSection = sections.find((section) => section.n === active);

  const scrollToSection = useCallback((sectionNumber: string, updateHash = true) => {
    const target = document.getElementById(`s-${sectionNumber}`);
    if (!target) return;
    if (updateHash) window.history.replaceState(null, '', `#s-${sectionNumber}`);
    const focusHeading = () => target.querySelector('h2')?.focus({ preventScroll: true });
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -96, duration: 1.1, onComplete: focusHeading });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
      window.setTimeout(focusHeading, reducedMotion ? 0 : 350);
    }
  }, [reducedMotion]);

  useEffect(() => {
    const nodes = sections.map(({ n }) => document.getElementById(`s-${n}`)).filter((node): node is HTMLElement => node !== null);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id.slice(2));
    }, { rootMargin: '-20% 0px -65% 0px' });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    const hash = window.location.hash.match(/^#s-(\d+)$/)?.[1];
    if (!hash || !sections.some((section) => section.n === hash)) return;
    const frame = window.requestAnimationFrame(() => scrollToSection(hash, false));
    return () => window.cancelAnimationFrame(frame);
  }, [scrollToSection, sections]);

  useGSAP(() => {
    registerGsapPlugins();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroWords = gsap.utils.toArray<HTMLElement>('[data-legal-word]', root.current);
    const pill = root.current?.querySelector<HTMLElement>('[data-legal-updated]');
    const shield = root.current?.querySelector<SVGPathElement>('[data-shield-outline]');
    const shackle = root.current?.querySelector<SVGPathElement>('[data-lock-shackle]');
    const glow = root.current?.querySelector<HTMLElement>('[data-shield-glow]');
    const sweep = root.current?.querySelector<HTMLElement>('[data-shield-sweep]');

    gsap.fromTo(heroWords, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'expo.out', delay: 0.15 });
    if (pill) gsap.fromTo(pill, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.55, delay: 0.65, ease: 'power2.out' });
    if (shield) {
      const length = shield.getTotalLength();
      gsap.set(shield, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(shield, { strokeDashoffset: 0, duration: 1.2, delay: 0.25, ease: 'power2.inOut' });
    }
    if (shackle) gsap.fromTo(shackle, { y: -5, rotate: -12, transformOrigin: 'center bottom' }, { y: 0, rotate: 0, duration: 0.4, delay: 0.8, ease: 'back.out(1.4)' });

    const hero = root.current?.querySelector('.legal-hero');
    if (hero && glow && sweep) {
      const breath = gsap.to(glow, { opacity: 0.85, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true });
      const lightSweep = gsap.fromTo(sweep, { xPercent: -170, opacity: 0 }, { xPercent: 170, opacity: 0.55, duration: 1.3, repeat: -1, repeatDelay: 6.7, ease: 'sine.inOut', paused: true, onRepeat: () => gsap.set(sweep, { opacity: 0 }) });
      ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onEnter: () => { breath.play(); lightSweep.play(); }, onEnterBack: () => { breath.play(); lightSweep.play(); }, onLeave: () => { breath.pause(); lightSweep.pause(); }, onLeaveBack: () => { breath.pause(); lightSweep.pause(); } });
    }

    const policySections = gsap.utils.toArray<HTMLElement>('[data-legal-section]', root.current);
    policySections.forEach((section) => {
      const heading = section.querySelector<HTMLElement>('.legal-heading-row');
      const paragraph = section.querySelector<HTMLElement>('.legal-paragraph');
      const rule = section.querySelector<HTMLElement>('.legal-rule');
      if (!heading || !paragraph || !rule) return;
      const reveal = gsap.timeline({ paused: true });
      reveal.fromTo(heading, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' })
        .fromTo(paragraph, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.2');
      ScrollTrigger.create({ trigger: section, start: 'top 88%', once: true, onEnter: () => reveal.play(0) });
      gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.out', transformOrigin: 'left center', scrollTrigger: { trigger: section, start: 'top 88%', once: true } });
    });

    if (progress.current) {
      ScrollTrigger.create({
        trigger: root.current?.querySelector('.legal-body'),
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => gsap.set(progress.current, { scaleX: self.progress }),
      });
    }

    const aurora = root.current?.querySelector<HTMLElement>('[data-legal-aurora]');
    if (aurora && window.matchMedia('(min-width: 640px)').matches) {
      const drift = gsap.to(aurora, { xPercent: 4, yPercent: 4, duration: 13, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true });
      ScrollTrigger.create({ trigger: root.current?.querySelector('.legal-body'), start: 'top bottom', end: 'bottom top', onEnter: () => drift.play(), onEnterBack: () => drift.play(), onLeave: () => drift.pause(), onLeaveBack: () => drift.pause() });
    }

    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts?.ready) void document.fonts.ready.then(refresh);
    else refresh();
  }, { scope: root, dependencies: [sections] });

  const clickSection = (sectionNumber: string) => {
    scrollToSection(sectionNumber);
    setTocOpen(false);
  };

  return (
    <div ref={root} className="legal-page">
      {!reducedMotion && <div ref={progress} className="legal-reading-progress" aria-hidden="true" />}
      <Header theme="dark" onOpenAudit={() => undefined} />
      <main>
        <section className="legal-hero" aria-labelledby="legal-title">
          <div className="legal-container legal-hero-inner">
            <div className="legal-hero-copy">
              <h1 id="legal-title" className="legal-title">
                {title.split(' ').map((word, index, words) => (
                  <Fragment key={`${word}-${index}`}><span className="legal-word-mask"><span data-legal-word className={index === words.length - 1 ? 'legal-title-accent' : undefined}>{word}</span></span>{index < words.length - 1 ? ' ' : ''}</Fragment>
                ))}
              </h1>
              <p className="legal-updated" data-legal-updated><span aria-hidden="true" />{updated}</p>
            </div>
            <div className="legal-shield-art" aria-hidden="true">
              <div className="legal-shield-glow" data-shield-glow />
              <div className="legal-shield-sweep" data-shield-sweep />
              <svg viewBox="0 0 240 260" fill="none" role="presentation">
                <defs><linearGradient id="legal-shield-gradient" x1="38" y1="30" x2="205" y2="221" gradientUnits="userSpaceOnUse"><stop stopColor="#22C55E"/><stop offset="1" stopColor="#B6F23D"/></linearGradient></defs>
                <path data-shield-outline d="M120 20 202 53v62c0 52-34 94-82 121-48-27-82-69-82-121V53l82-33Z" stroke="url(#legal-shield-gradient)" strokeWidth="2.5" strokeLinejoin="round" />
                <path data-lock-shackle d="M96 116v-13a24 24 0 0 1 48 0v13" stroke="url(#legal-shield-gradient)" strokeWidth="2.5" strokeLinecap="round" />
                <rect x="83" y="113" width="74" height="57" rx="10" stroke="url(#legal-shield-gradient)" strokeWidth="2.5" />
                <circle cx="120" cy="137" r="4" fill="#B6F23D"/><path d="M120 141v10" stroke="#B6F23D" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="31" cy="79" r="3" fill="#22C55E"/><circle cx="207" cy="101" r="3" fill="#B6F23D"/><circle cx="181" cy="218" r="2.5" fill="#22C55E"/>
              </svg>
            </div>
          </div>
        </section>

        <div className="legal-body">
          <div className="legal-aurora" data-legal-aurora aria-hidden="true" />
          <div className="legal-container legal-content-grid">
            <aside className="legal-toc-area">
              <button className="legal-toc-toggle" type="button" aria-label="Table of contents" aria-expanded={tocOpen} onClick={() => setTocOpen((open) => !open)}>
                <span className="legal-sr-only">Table of contents</span>
                <HiChevronDown aria-hidden="true" className={tocOpen ? 'legal-chevron is-open' : 'legal-chevron'} />
              </button>
              <nav className={`legal-toc${tocOpen ? ' is-open' : ''}`} aria-label="Table of contents">
                <ol>
                  {sections.map((section) => (
                    <li key={section.n}>
                      <a href={`#s-${section.n}`} data-n={section.n} aria-current={active === section.n ? 'location' : undefined} className={active === section.n ? 'is-active' : undefined} onClick={(event) => { event.preventDefault(); clickSection(section.n); }}>
                        {active === section.n && <motion.span className="legal-toc-indicator" layoutId="legal-toc-indicator" transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }} />}
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>

            <div className="legal-sections">
              {sections.map((section) => (
                <section key={section.n} id={`s-${section.n}`} data-n={section.n} className="legal-section" aria-labelledby={`legal-heading-${section.n}`} data-legal-section>
                  <div className="legal-heading-row">
                    <span className="legal-section-number" data-n={section.n} aria-hidden="true" />
                    <div className="legal-heading-copy">
                      <h2 id={`legal-heading-${section.n}`} tabIndex={-1}>{section.title}</h2>
                      <span className="legal-rule" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="legal-paragraph">
                    {renderLegalText(section)}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
