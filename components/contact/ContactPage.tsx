'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { HiArrowUp } from 'react-icons/hi2';
import { useGSAP } from '@gsap/react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { contactPage, map } from '@/data/contact';
import { registerGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap-register';
import { ContactForm } from './ContactForm';
import './contact.css';

export function ContactPage() {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);
  const [mapUnlocked, setMapUnlocked] = useState(false);
  const warnedMap = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { setMapUnlocked(sessionStorage.getItem('leadsgrow-map-unlocked') === 'true'); } catch { /* Optional map preference. */ }
    if (!map.embedUrl && process.env.NODE_ENV === 'development' && !warnedMap.current) {
      warnedMap.current = true;
      console.warn('NEXT_PUBLIC_GOOGLE_MAP_EMBED_URL is empty; showing the static map illustration.');
    }
  }, []);

  useGSAP(() => {
    registerGsapPlugins();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const titleWords = gsap.utils.toArray<HTMLElement>('[data-contact-word]', root.current);
    const intro = root.current?.querySelector<HTMLElement>('[data-contact-intro]');
    const rule = root.current?.querySelector<HTMLElement>('[data-contact-rule]');
    const plane = root.current?.querySelector<SVGGElement>('[data-paper-plane]');
    const path = root.current?.querySelector<SVGPathElement>('[data-flight-path]');
    const glow = root.current?.querySelector<HTMLElement>('[data-contact-glow]');
    const card = root.current?.querySelector<HTMLElement>('[data-contact-card]');
    const hero = root.current?.querySelector<HTMLElement>('.contact-hero');

    gsap.fromTo(titleWords, { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: 'expo.out', delay: 0.1 });
    if (rule) gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.65, delay: 0.55, ease: 'power2.inOut', transformOrigin: 'left center' });
    if (intro) gsap.fromTo(intro, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.55, ease: 'expo.out' });
    if (path) {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(path, { strokeDashoffset: 0, duration: 1.4, delay: 0.35, ease: 'power2.inOut' });
    }
    if (card) {
      gsap.fromTo(card, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, delay: 0.35, ease: 'expo.out' });
      gsap.fromTo(card.querySelectorAll('[data-contact-field]'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, delay: 0.8, ease: 'expo.out' });
    }

    let idle: gsap.core.Timeline | undefined;
    if (hero && plane && glow) {
      idle = gsap.timeline({ repeat: -1, paused: true });
      idle.to(plane, { y: -6, duration: 2.2, ease: 'sine.inOut' }).to(plane, { y: 0, duration: 2.2, ease: 'sine.inOut' });
      idle.to(glow, { opacity: 0.85, duration: 3, ease: 'sine.inOut' }, 0).to(glow, { opacity: 0.55, duration: 3, ease: 'sine.inOut' }, 3);
      ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onEnter: () => idle?.play(), onEnterBack: () => idle?.play(), onLeave: () => idle?.pause(), onLeaveBack: () => idle?.pause() });
    }
    const handleVisibility = () => { if (document.hidden) idle?.pause(); else if (hero && ScrollTrigger.isInViewport(hero)) idle?.play(); };
    document.addEventListener('visibilitychange', handleVisibility);

    const mapCard = root.current?.querySelector<HTMLElement>('.contact-map-card');
    if (mapCard) gsap.fromTo(mapCard, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: mapCard, start: 'top 85%', once: true }, onStart: () => gsap.fromTo(mapCard.firstElementChild, { scale: 1.06 }, { scale: 1, duration: 1, ease: 'power2.out' }) });

    const ctaWords = gsap.utils.toArray<HTMLElement>('[data-cta-word]', root.current);
    if (ctaWords.length) gsap.fromTo(ctaWords, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75, stagger: 0.035, ease: 'expo.out', scrollTrigger: { trigger: '.contact-closing-cta', start: 'top 85%', once: true } });

    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts?.ready) void document.fonts.ready.then(refresh);
    else refresh();
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, { scope: root });

  const scrollToForm = () => {
    const form = document.getElementById('contact-form');
    const firstField = document.getElementById('contact-name');
    if (!form || !firstField) {
      const success = document.getElementById('contact-success');
      success?.scrollIntoView({ behavior: reducedMotion.current ? 'auto' : 'smooth', block: 'center' });
      success?.focus({ preventScroll: true });
      return;
    }
    const lenis = (window as Window & { __lenis?: { scrollTo: (target: HTMLElement, options?: { offset?: number; duration?: number; onComplete?: () => void }) => void } }).__lenis;
    if (lenis && !reducedMotion.current) lenis.scrollTo(form, { offset: -120, duration: 1, onComplete: () => firstField.focus({ preventScroll: true }) });
    else {
      form.scrollIntoView({ behavior: reducedMotion.current ? 'auto' : 'smooth', block: 'center' });
      window.setTimeout(() => firstField.focus({ preventScroll: true }), reducedMotion.current ? 0 : 350);
    }
  };

  const unlockMap = () => {
    setMapUnlocked(true);
    try { sessionStorage.setItem('leadsgrow-map-unlocked', 'true'); } catch { /* Optional map preference. */ }
  };

  return (
    <div className="contact-page" ref={root}>
      <Header theme="dark" onOpenAudit={() => undefined} />
      <main>
        <section className="contact-hero" aria-labelledby="contact-title">
          <div className="contact-glow" data-contact-glow aria-hidden="true" />
          <div className="contact-container contact-hero-grid">
            <div className="contact-intro-block">
              <h1 className="contact-title" id="contact-title">
                {contactPage.hero.title.split(' ').map((word, index, words) => <Fragment key={`${word}-${index}`}><span className="contact-word-mask"><span data-contact-word className={word === 'Us!' ? 'contact-title-accent' : undefined}>{word}</span></span>{index < words.length - 1 ? ' ' : ''}</Fragment>)}
              </h1>
              <h2 className="contact-subtitle">{contactPage.hero.subtitle}</h2>
              <span className="contact-subtitle-rule" data-contact-rule aria-hidden="true" />
              <p className="contact-intro" data-contact-intro>{contactPage.hero.text}</p>
              <svg className="contact-plane-art" viewBox="0 0 460 270" fill="none" aria-hidden="true">
                <defs><linearGradient id="contact-art-gradient" x1="90" y1="230" x2="370" y2="36" gradientUnits="userSpaceOnUse"><stop stopColor="#16A34A"/><stop offset="1" stopColor="#B6F23D"/></linearGradient></defs>
                <path data-flight-path d="M28 214C92 190 109 126 190 141c81 15 101 64 150 30 35-24 28-68 86-112" stroke="url(#contact-art-gradient)" strokeWidth="2" strokeDasharray="3 11" strokeLinecap="round" />
                <g opacity=".9"><path d="M67 63h114a18 18 0 0 1 18 18v57a18 18 0 0 1-18 18h-52l-28 21v-21H67a18 18 0 0 1-18-18V81a18 18 0 0 1 18-18Z" stroke="url(#contact-art-gradient)" strokeWidth="2"/><path d="M80 91h83M80 111h58" stroke="url(#contact-art-gradient)" strokeWidth="3" strokeLinecap="round"/><circle cx="205" cy="111" r="4" fill="#B6F23D"/></g>
                <g data-paper-plane transform="translate(0 0)"><path d="m263 118 119-65-51 116-21-39-47-12Z" stroke="url(#contact-art-gradient)" strokeWidth="2.5" strokeLinejoin="round"/><path d="m310 130 72-77-51 116-21-39Z" stroke="url(#contact-art-gradient)" strokeWidth="2" strokeLinejoin="round"/><path d="m263 118 68 12" stroke="url(#contact-art-gradient)" strokeWidth="2"/></g>
                <circle cx="242" cy="205" r="15" stroke="#22C55E" strokeOpacity=".6"/><circle cx="242" cy="205" r="6" fill="#B6F23D"/><circle cx="409" cy="197" r="18" stroke="#22C55E" strokeOpacity=".55"/><circle cx="409" cy="197" r="7" fill="#B6F23D"/><circle cx="397" cy="88" r="10" stroke="#B6F23D" strokeOpacity=".7"/>
              </svg>
            </div>
            <div data-contact-card><ContactForm /></div>
          </div>
        </section>

        <section className="contact-map-section" aria-label="Office location map">
          <div className="contact-container">
            <div className={`contact-map-card${mapUnlocked ? ' is-unlocked' : ''}`}>
              {map.embedUrl ? <iframe src={map.embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Office location map" allowFullScreen width="100%" height="100%" /> : <MapIllustration />}
              {map.embedUrl && !mapUnlocked && <button type="button" className="contact-map-guard" onClick={unlockMap} aria-label="Enable map interaction" />}
              {map.embedUrl && <div className="contact-map-tint" aria-hidden="true" />}
            </div>
          </div>
        </section>

        <section className="contact-closing-cta" aria-labelledby="contact-cta-title">
          <svg className="contact-growth-arrow" viewBox="0 0 1000 500" aria-hidden="true"><path d="M0 430 770 50 708 8l180-12-42 184-31-72L10 496Z" /></svg>
          <div className="contact-cta-rings" aria-hidden="true"><span /><span /><span /></div>
          <div className="contact-cta-inner">
            <h2 id="contact-cta-title">{contactPage.cta.title.split(' ').map((word, index, words) => <Fragment key={`${word}-${index}`}><span className="contact-cta-word-mask"><span data-cta-word className={word === 'Next' || word === 'Level?' ? 'contact-cta-accent' : undefined}>{word}</span></span>{index < words.length - 1 ? ' ' : ''}</Fragment>)}</h2>
            <p>{contactPage.cta.text}</p>
            <button type="button" className="contact-cta-button" aria-label="Go to the contact form" onClick={scrollToForm}><HiArrowUp aria-hidden="true" /></button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function MapIllustration() {
  return (
    <div className="contact-map-illustration" role="img" aria-label="Abstract map illustration">
      <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1200" height="600" fill="#E7F1E9" />
        <path d="M0 124h1200M0 264h1200M0 446h1200M166 0v600M398 0v600M694 0v600M964 0v600" stroke="#B5D2BB" strokeWidth="28" />
        <path d="M-40 570C164 488 274 526 428 434c153-92 169-226 332-268 140-37 211 26 480-93" fill="none" stroke="#8BCFA0" strokeWidth="75" strokeLinecap="round" />
        <path d="M-40 570C164 488 274 526 428 434c153-92 169-226 332-268 140-37 211 26 480-93" fill="none" stroke="#F6FAF7" strokeWidth="57" strokeLinecap="round" />
        <path d="M190 99h116v54H190zM460 310h142v69H460zM744 468h130v62H744zM1011 198h142v66h-142zM52 328h92v72H52z" fill="#D6E8D9" />
        <circle className="contact-map-pin-ping" cx="695" cy="260" r="48" fill="none" stroke="#16A34A" strokeWidth="3" />
        <path d="M695 181c-30 0-54 24-54 54 0 39 54 101 54 101s54-62 54-101c0-30-24-54-54-54Zm0 73a19 19 0 1 1 0-38 19 19 0 0 1 0 38Z" fill="#16A34A" />
      </svg>
    </div>
  );
}
