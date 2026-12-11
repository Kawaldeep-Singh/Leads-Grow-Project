'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { HiArrowUp } from 'react-icons/hi2';
import Image from 'next/image';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { contactPage, map } from '@/data/contact';
import { BRAND } from '@/lib/constants';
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
              <div className="contact-breadcrumb" data-contact-word>
                <span className="contact-breadcrumb-rule" aria-hidden="true" />
                <nav aria-label="Breadcrumb">
                  <ol>
                    <li><Link href="/">Home</Link></li>
                    <li aria-hidden="true" className="contact-breadcrumb-sep">/</li>
                    <li aria-current="page">Contact</li>
                  </ol>
                </nav>
              </div>
              <h1 className="contact-subtitle" id="contact-title">{contactPage.hero.subtitle}</h1>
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
              {map.embedUrl ? <iframe src={map.embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Office location map" allowFullScreen width="100%" height="100%" /> : <MapPhoto />}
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

/** Screenshot of the office area on Google Maps, with our pin over its location dot. Opens Google Maps on click. */
function MapPhoto() {
  return (
    <a
      className="contact-map-photo"
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BRAND.address)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open our office location in Google Maps: ${BRAND.address}`}
    >
      <Image src="/images/contact/office-map.png" alt="" fill sizes="(min-width: 1280px) 1200px, 100vw" style={{ objectFit: 'cover' }} />
      <span className="contact-map-pin" aria-hidden="true">
        <span className="contact-map-pin__ping" />
        <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
        <span className="contact-map-pin__label">Leads Grow</span>
      </span>
      <span className="contact-map-open" aria-hidden="true">Open in Google Maps ↗</span>
    </a>
  );
}
