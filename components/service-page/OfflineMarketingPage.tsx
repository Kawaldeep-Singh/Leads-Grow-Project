'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, CarFront, Gift, MapPin, Megaphone, Presentation, Printer, Store, Building2 } from 'lucide-react';
import { AboutStory } from '@/components/sections/about/AboutStory';
import { Industries } from '@/components/sections/Industries';
import type { OfflineMarketingContent } from '@/data/servicePages/offline-marketing';
import { offlineMarketingMedia } from '@/data/servicePages/offline-marketing.media';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins, ScrollTrigger } from '@/lib/gsap-register';
import { ServiceCTA } from './ServiceSections';
import { ServicePageHero } from './ServicePageHero';
import { Accent, SectionHeading } from './SectionHeading';
import { AmbientZone } from './ambient/AmbientZone';
import { AutoRickshaw, Billboard, Leaflet, LiftDoors, Person, ShopFront, SkylineLayer, StreetPin, StreetServiceIllustration } from './mockups/street/StreetKit';

const ink = '#0B0F0D';
const green = '#16A34A';
const brightGreen = '#22C55E';
const lime = '#B6F23D';

function StreetHeroScene({ reducedMotion }: { reducedMotion: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  const pointerQuickTo = useRef<((value: number) => void)[]>([]);

  useGSAP(() => {
    registerGsapPlugins();
    const frame = frameRef.current;
    const svg = svgRef.current;
    if (!frame || !svg) return;
    const layers = gsap.utils.toArray<SVGGElement>('[data-skyline-layer]', svg);
    const windows = gsap.utils.toArray<SVGRectElement>('[data-window="lit"]', svg);
    const dots = gsap.utils.toArray<SVGCircleElement>('[data-beam-dot]', svg);
    const pins = gsap.utils.toArray<SVGGElement>('[data-scene-pin]', svg);
    const pinRings = gsap.utils.toArray<SVGCircleElement>('[data-scene-pin-ring]', svg);
    const auto = svg.querySelector<SVGGElement>('[data-scene-auto]');
    const billboard = svg.querySelector<SVGGElement>('[data-scene-billboard]');
    const logoArrow = svg.querySelector<SVGPathElement>('[data-scene-arrow]');
    const phone = svg.querySelector<SVGGElement>('[data-phone-edge]');
    const flyers = gsap.utils.toArray<SVGGElement>('[data-flyer]', svg);
    if (reducedMotion || reduced) {
      // SVG transforms come from presentation attributes in this scene. Leave those intact
      // for its static reduced-motion frame; the artwork is already drawn in final positions.
      return;
    }

    gsap.set(dots, { opacity: 0, scale: 0.4, transformOrigin: 'center' });
    gsap.set(layers, { y: 36, opacity: 0.52 });
    gsap.set(windows, { attr: { 'fill-opacity': 0.08 } });
    gsap.set(pins, { y: -38, opacity: 0, transformOrigin: '50% 100%' });
    gsap.set(pinRings, { scale: 0.45, opacity: 0, transformOrigin: 'center' });
    if (auto) gsap.set(auto, { x: -180, opacity: 0 });
    if (billboard) gsap.set(billboard, { opacity: 0.22 });
    if (logoArrow) {
      const length = logoArrow.getTotalLength();
      gsap.set(logoArrow, { strokeDasharray: length, strokeDashoffset: length });
    }
    if (phone) gsap.set(phone, { filter: 'drop-shadow(0 0 0px rgba(182,242,61,0))' });
    gsap.set(flyers, { y: -22, opacity: 0, rotate: -12 });

    let isVisible = false;
    let pageVisible = !document.hidden;
    const skylineDrift = gsap.timeline({ paused: true, repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } });
    layers.forEach((layer, index) => skylineDrift.to(layer, { y: index % 2 ? -4 : -2, duration: 4 + index * 1.4 }, 0));
    const autoCruise = auto ? gsap.to(auto, { x: 175, duration: 7, repeat: -1, repeatDelay: 5.5, ease: 'sine.inOut', paused: true, yoyo: true }) : null;
    const pinPulse = pinRings.length ? gsap.to(pinRings, { scale: 1.9, opacity: 0, duration: 1.25, stagger: 0.28, repeat: -1, repeatDelay: 4.9, ease: 'sine.out', paused: true, transformOrigin: 'center' }) : null;
    const loops: gsap.core.Animation[] = [skylineDrift];
    if (autoCruise) loops.push(autoCruise);
    if (pinPulse) loops.push(pinPulse);
    const syncLoops = () => loops.forEach((loop) => isVisible && pageVisible ? loop.play() : loop.pause());
    const observer = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; syncLoops(); }, { threshold: 0.08 });
    observer.observe(frame);
    const visibilityChange = () => { pageVisible = !document.hidden; syncLoops(); };
    document.addEventListener('visibilitychange', visibilityChange);

    const intro = gsap.timeline({ delay: 0.12, scrollTrigger: { trigger: frame, start: 'top 86%', once: true }, onComplete: syncLoops });
    if (phone) intro.to(phone, { filter: 'drop-shadow(0 0 20px rgba(182,242,61,.42))', duration: 0.32, ease: 'power2.out' }, 0);
    intro.to(dots, { opacity: 1, scale: 1, duration: 0.22, stagger: 0.06, ease: 'none' }, 0.12)
      .to(layers, { y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: 'expo.out' }, 0.62)
      .to(windows, { attr: { 'fill-opacity': 0.62 }, duration: 0.45, stagger: 0.035, ease: 'power2.out' }, 0.88);
    if (billboard) intro.to(billboard, { opacity: 1, duration: 0.12, repeat: 2, yoyo: true, ease: 'none' }, 1.5).to(billboard, { opacity: 1, duration: 0.15 }, 1.92);
    if (logoArrow) intro.to(logoArrow, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, 1.72);
    if (pins.length) intro.to(pins, { y: 0, opacity: 1, duration: 0.52, stagger: 0.17, ease: 'back.out(1.6)' }, 2.0);
    if (pinRings.length) intro.to(pinRings, { scale: 1.35, opacity: 0.38, duration: 0.55, stagger: 0.17, ease: 'power2.out' }, 2.12);
    if (auto) intro.to(auto, { x: 0, opacity: 1, duration: 1.05, ease: 'power2.inOut' }, 2.45);
    if (flyers.length) intro.to(flyers, { y: 0, opacity: 1, rotate: 8, duration: 0.8, stagger: 0.12, ease: 'power2.out' }, 2.72);

    pointerQuickTo.current = layers.map((layer) => gsap.quickTo(layer, 'x', { duration: 0.55, ease: 'power2.out' }));
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    const move = (event: globalThis.PointerEvent) => {
      if (!finePointer.matches) return;
      const rect = frame.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      pointerQuickTo.current.forEach((quickTo, index) => quickTo(x * (index + 1) * 6));
    };
    const resetPointer = () => pointerQuickTo.current.forEach((quickTo) => quickTo(0));
    frame.addEventListener('pointermove', move);
    frame.addEventListener('pointerleave', resetPointer);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibilityChange);
      frame.removeEventListener('pointermove', move);
      frame.removeEventListener('pointerleave', resetPointer);
      loops.forEach((loop) => loop.kill());
      intro.scrollTrigger?.kill();
      pointerQuickTo.current = [];
    };
  }, { scope: frameRef, dependencies: [reducedMotion, reduced], revertOnUpdate: true });

  return <div ref={frameRef} className="offline-street-frame relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border border-white/[.08] bg-[#0D1711] shadow-[0_28px_90px_rgba(0,0,0,.38)] sm:rounded-[32px] lg:aspect-[5/4]">
    <svg ref={svgRef} aria-hidden="true" viewBox="0 0 800 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs><linearGradient id="offline-night" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0D1711"/><stop offset=".65" stopColor="#15241A"/><stop offset="1" stopColor="#19271D"/></linearGradient><radialGradient id="offline-lamp"><stop stopColor="#FBBF24" stopOpacity=".28"/><stop offset="1" stopColor="#FBBF24" stopOpacity="0"/></radialGradient></defs>
      <rect width="800" height="640" fill="url(#offline-night)"/><ellipse cx="622" cy="290" rx="245" ry="210" fill="url(#offline-lamp)"/>
      <g className="hidden md:inline" data-phone-edge="true"><path d="M-28 215q0-26 28-26h70q20 0 20 24v214H-28z" fill="#050807" stroke="#586C5D" strokeWidth="4"/><rect x="-7" y="219" width="72" height="167" rx="7" fill="#14211A"/><rect x="4" y="239" width="51" height="8" rx="4" fill="#B6F23D" fillOpacity=".75"/><rect x="4" y="259" width="37" height="5" rx="2.5" fill="#F6FAF7" fillOpacity=".4"/><rect x="4" y="274" width="46" height="5" rx="2.5" fill="#F6FAF7" fillOpacity=".23"/><rect x="4" y="310" width="51" height="52" rx="7" fill="#16A34A" fillOpacity=".3"/><circle cx="29" cy="403" r="4" fill="#B6F23D"/></g>
      <g className="hidden md:inline" fill="#B6F23D" data-beam-group="true">{Array.from({ length: 10 }, (_, index) => <circle key={index} data-beam-dot="true" cx={105 + index * 35} cy={321 + Math.sin(index * 0.6) * 6} r={index % 3 === 0 ? 3.2 : 2.4} />)}</g>
      <SkylineLayer layer={0}/><SkylineLayer layer={1}/><SkylineLayer layer={2}/>
      <path d="M0 473h800v167H0z" fill="#080D0A"/><path d="M0 509h800" stroke="#B6F23D" strokeOpacity=".46" strokeWidth="2" strokeDasharray="26 24"/><path d="M0 591h800" stroke="#25382B" strokeWidth="3"/>
      <g data-scene-billboard="true"><Billboard hideArrow/><path data-scene-arrow d="m558 181 35-20v11l34-7-34 24v-11l-35 8" fill="none" stroke="#B6F23D" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/></g>
      <ShopFront x={620} y={378} scale={0.82}/>
      <g className="hidden md:inline" data-scene-pin="true" transform="translate(470 246)"><circle data-scene-pin-ring cx="22" cy="21" r="18" fill="none" stroke="#B6F23D" strokeWidth="2"/><StreetPin width="34" height="44"/></g>
      <g data-scene-pin="true" transform="translate(635 296)"><circle data-scene-pin-ring cx="22" cy="21" r="18" fill="none" stroke="#B6F23D" strokeWidth="2"/><StreetPin width="34" height="44"/></g>
      <g data-scene-pin="true" transform="translate(735 269)"><circle data-scene-pin-ring cx="22" cy="21" r="18" fill="none" stroke="#B6F23D" strokeWidth="2"/><StreetPin width="34" height="44"/></g>
      <g data-scene-auto="true" transform="translate(395 466) scale(.83)"><AutoRickshaw/></g>
      <g data-flyer="true" transform="translate(345 390) scale(.2)"><Leaflet/></g><g data-flyer="true" transform="translate(392 376) scale(.16)"><Leaflet/></g><g data-flyer="true" transform="translate(418 405) scale(.12)"><Leaflet/></g>
      <path d="M268 520h38m36 0h38m36 0h38m36 0h38m36 0h38m36 0h38" stroke="#FBBF24" strokeOpacity=".28" strokeWidth="2"/>
    </svg>
  </div>;
}

function OfflineHero({ content }: { content: OfflineMarketingContent }) {
  const reducedMotion = useReducedMotion();
  return <ServicePageHero
    id="offline-hero-title"
    service={content.hero.eyebrow}
    lines={content.hero.lines}
    text={content.hero.text}
    visual={<StreetHeroScene reducedMotion={reducedMotion}/>}
  />;
}

const MAP_PINS = [[82,164],[418,164],[411,354],[88,354],[174,72],[326,72]] as const;
const BENEFIT_CYCLE_MS = 2600;

function LocalMap({ activeBenefit, mapRef }: { activeBenefit: number | null; mapRef: RefObject<SVGSVGElement | null> }) {
  const pins = MAP_PINS;
  const routes = ['M250 250Q166 205 82 164','M250 250Q335 206 418 164','M250 250Q353 301 411 354','M250 250Q146 299 88 354','M250 250Q181 145 174 72','M250 250Q320 144 326 72'];
  return <svg ref={mapRef} aria-hidden="true" viewBox="0 0 500 500" className="relative block aspect-square w-full overflow-hidden rounded-[24px] border border-[#0B0F0D]/10 bg-[#EAF3EC] shadow-[0_24px_70px_rgba(11,15,13,.12)] sm:rounded-[28px]">
    <defs>
      <linearGradient id="offline-map-ground" x2="1" y2="1"><stop stopColor="#F1F7F2"/><stop offset="1" stopColor="#DFECE2"/></linearGradient>
      <linearGradient id="offline-map-water" x2="0.9" y2="1"><stop stopColor="#A8D9D0"/><stop offset="1" stopColor="#78B9AD"/></linearGradient>
      <pattern id="offline-map-grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#16A34A" fillOpacity=".12"/></pattern>
      <filter id="offline-map-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#0B0F0D" floodOpacity=".12"/></filter>
    </defs>
    <rect width="500" height="500" fill="url(#offline-map-ground)"/><rect width="500" height="500" fill="url(#offline-map-grid)"/>
    {/* Neighborhood blocks */}
    <g fill="#FFFFFF" fillOpacity=".78" stroke="#D8E6DB" strokeWidth="1.5">
      <path d="M28 28h118v82H28zM165 28h105v82H165zM289 28h178v82H289zM28 132h83v92H28zM128 132h142v92H128zM289 132h84v92h-84zM390 132h77v92h-77z"/>
      <path d="M28 276h84v88H28zM129 276h141v88H129zM289 276h84v88h-84zM390 276h77v88h-77zM28 382h118v90H28zM165 382h105v90H165zM289 382h178v90H289z"/>
    </g>
    {/* Streets, crossings and lane markings */}
    <g fill="none" strokeLinecap="round">
      <path d="M0 118h500M0 244h500M0 371h500M154 0v500M278 0v500M382 0v500" stroke="#FFFFFF" strokeWidth="22"/>
      <path d="M0 118h500M0 244h500M0 371h500M154 0v500M278 0v500M382 0v500" stroke="#CBD9CE" strokeWidth="1.5"/>
      <path d="M0 118h500M0 244h500M0 371h500M154 0v500M278 0v500M382 0v500" stroke="#A7B9AC" strokeWidth="1" strokeDasharray="5 11"/>
    </g>
    {/* Park, sports field and a winding creek */}
    <path d="M28 132h83v92H28z" fill="#B8DDB8"/><path d="M37 151q18-17 35 0t30 0M37 184q18-17 35 0t30 0" fill="none" stroke="#7DBB83" strokeWidth="3" strokeLinecap="round"/>
    <path d="M298 286h66v68h-66z" fill="#C5E4C5"/><path d="M307 296h48v48h-48z" fill="none" stroke="#72B77A" strokeWidth="2"/><path d="M331 296v48m-24-24h48" stroke="#72B77A" strokeWidth="1.5"/>
    <path d="M-10 426q69-72 137-22t125-2 126-12 137-87" fill="none" stroke="#FFFFFF" strokeWidth="31"/><path d="M-10 426q69-72 137-22t125-2 126-12 137-87" fill="none" stroke="url(#offline-map-water)" strokeWidth="22"/>
    {/* Small building footprints */}
    <g fill="#DCE9DF" stroke="#C6D8CA" strokeWidth="1"><rect x="42" y="42" width="36" height="27" rx="4"/><rect x="88" y="51" width="44" height="43" rx="4"/><rect x="180" y="45" width="70" height="52" rx="5"/><rect x="309" y="42" width="60" height="58" rx="5"/><rect x="397" y="43" width="57" height="48" rx="5"/><rect x="43" y="291" width="53" height="58" rx="5"/><rect x="174" y="291" width="78" height="54" rx="5"/><rect x="398" y="293" width="56" height="54" rx="5"/><rect x="42" y="399" width="88" height="57" rx="5"/><rect x="179" y="398" width="70" height="59" rx="5"/><rect x="307" y="400" width="59" height="57" rx="5"/><rect x="397" y="399" width="57" height="58" rx="5"/></g>
    <g fill="#A9C7AE"><rect x="49" y="48" width="8" height="8" rx="2"/><rect x="62" y="48" width="8" height="8" rx="2"/><rect x="188" y="53" width="12" height="8" rx="2"/><rect x="206" y="53" width="12" height="8" rx="2"/><rect x="318" y="50" width="12" height="8" rx="2"/><rect x="336" y="50" width="12" height="8" rx="2"/><rect x="407" y="52" width="12" height="8" rx="2"/><rect x="425" y="52" width="12" height="8" rx="2"/></g>
    {/* Highlighted routes from the campaign hub to six neighborhoods */}
    {routes.map((route, index) => <g key={route} data-map-route={index} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={activeBenefit === index ? 1 : 0}>
      <path d={route} stroke="#FFFFFF" strokeWidth="8"/><path d={route} stroke={lime} strokeWidth="4" strokeDasharray="1 10"/>
    </g>)}
    <circle cx="250" cy="250" r="48" fill="#16A34A" fillOpacity=".12"/><circle cx="250" cy="250" r="38" fill="none" stroke="#16A34A" strokeOpacity=".38" strokeDasharray="3 7"/>
    <g data-map-hub="true" transform="translate(234 228)" filter="url(#offline-map-shadow)"><path d="M16 1C7.7 1 1 7.7 1 16.1 1 27 16 40 16 40s15-13 15-23.9C31 7.7 24.3 1 16 1Z" fill="#0B0F0D"/><circle cx="16" cy="15" r="6" fill="#22C55E"/><circle cx="16" cy="15" r="2.5" fill="#F6FAF7"/></g>
    {pins.map(([x,y],index) => <g key={index} data-benefit-pin={index} transform={`translate(${x-14} ${y-19})`} filter="url(#offline-map-shadow)"><circle data-pin-ripple="true" cx="14" cy="15" r="17" fill="none" stroke={green} strokeWidth="2" opacity="0"/><path d="M14 1C6.8 1 1 6.8 1 14 1 24 14 37 14 37s13-13 13-23C27 6.8 21.2 1 14 1Z" fill="#16A34A"/><circle cx="14" cy="13" r="5" fill="#F6FAF7"/></g>)}
  </svg>;
}

function OfflineWhy({ content }: { content: OfflineMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const mapRef = useRef<SVGSVGElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const benefitRefs = useRef<HTMLLIElement[]>([]);
  const [activeBenefit, setActiveBenefit] = useState<number | null>(0);
  const [interacting, setInteracting] = useState(false);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    const section = sectionRef.current;
    const map = mapRef.current;
    if (!section || !map) return;
    const highlighter = section.querySelector<HTMLElement>('[data-highlighter]');
    if (reducedMotion) {
      gsap.set(map.querySelectorAll('[data-benefit-pin]'), { opacity: 1 });
      if (highlighter) gsap.set(highlighter, { scaleX: 1 });
      return;
    }
    if (highlighter) gsap.fromTo(highlighter, { scaleX: 0 }, { scaleX: 1, duration: 0.65, ease: 'power2.inOut', scrollTrigger: { trigger: section, start: 'top 72%', once: true } });
    const markers = gsap.utils.toArray<SVGGElement>('[data-benefit-pin]', map);
    gsap.fromTo(markers, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.58, stagger: 0.1, ease: 'back.out(1.6)', scrollTrigger: { trigger: section, start: 'top 72%', once: true } });
    const paragraph = copyRef.current;
    const words = paragraph?.querySelectorAll<HTMLElement>('[data-map-word]');
    if (paragraph && words?.length) gsap.fromTo(words, { color: 'rgba(11,15,13,.28)' }, { color: ink, ease: 'none', stagger: 0.012, scrollTrigger: { trigger: paragraph, start: 'top 70%', end: 'bottom 38%', scrub: 0.55, invalidateOnRefresh: true } });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });

  useEffect(() => {
    if (reducedMotion || interacting) return;
    const section = sectionRef.current;
    if (!section) return;
    let visible = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => { if (visible && !document.hidden && !interacting && !timer) timer = setInterval(() => setActiveBenefit((index) => ((index ?? -1) + 1) % content.why.points.length), BENEFIT_CYCLE_MS); };
    const stop = () => { if (timer) clearInterval(timer); timer = undefined; };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); }, { threshold: 0.12 });
    observer.observe(section);
    const visibility = () => document.hidden ? stop() : start();
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); stop(); };
  }, [content.why.points.length, interacting, reducedMotion]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || activeBenefit === null) return;
    const marker = map.querySelector<SVGGElement>(`[data-benefit-pin="${activeBenefit}"]`);
    const ripple = marker?.querySelector<SVGCircleElement>('[data-pin-ripple]');
    const route = map.querySelector<SVGPathElement>(`[data-map-route="${activeBenefit}"]`);
    if (reducedMotion) return;
    if (marker) gsap.fromTo(marker, { scale: 0.82, transformOrigin: '50% 50%' }, { scale: 1.22, duration: 0.22, yoyo: true, repeat: 1, ease: 'back.out(1.6)' });
    if (ripple) gsap.fromTo(ripple, { scale: 0.5, opacity: 0.8, transformOrigin: '50% 50%' }, { scale: 1.8, opacity: 0, duration: 0.65, ease: 'power2.out' });
    if (route) gsap.fromTo(route, { strokeDashoffset: 80 }, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' });
    const callout = sectionRef.current?.querySelector<HTMLElement>('[data-map-callout] > span');
    if (callout) gsap.fromTo(callout, { y: 8, opacity: 0, scale: .92 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.7)' });
  }, [activeBenefit, reducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || activeBenefit === null) return;
    const bar = section.querySelector<HTMLElement>(`[data-benefit-bar="${activeBenefit}"]`);
    if (!bar) return;
    if (reducedMotion || interacting) { gsap.set(bar, { scaleX: 1 }); return; }
    const tween = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: BENEFIT_CYCLE_MS / 1000, ease: 'none' });
    return () => { tween.kill(); };
  }, [activeBenefit, interacting, reducedMotion]);

  const activate = (index: number) => { setActiveBenefit(index); setInteracting(true); };
  const resetInteraction = () => setInteracting(false);
  const activePin = activeBenefit === null ? null : MAP_PINS[activeBenefit];
  const activePoint = activeBenefit === null ? null : content.why.points[activeBenefit];
  return <section ref={sectionRef} aria-labelledby="offline-why-title" className="section-y relative overflow-hidden bg-[#F6FAF7] text-[#0B0F0D]">
    <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-24 size-[520px] rounded-full bg-[#16A34A]/[.07] blur-[120px]" />
    <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-0 size-[380px] rounded-full bg-[#B6F23D]/[.12] blur-[110px]" />
    <div className="site-container relative">
      <SectionHeading id="offline-why-title" title={<>Why <Accent>Offline Marketing?</Accent></>} />
      <div className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <p ref={copyRef} className="max-w-[36em] border-l-4 border-[#16A34A] pl-5 text-lg font-medium leading-[1.7] text-[#5B6B63] sm:text-xl">{content.why.text.split(/(\s+)/).map((part, index) => /\s+/.test(part) ? part : <span data-map-word key={`${index}-${part}`}>{part}</span>)}</p>
          <ul className="mt-8 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">{content.why.points.map((point, index) => {
            const active = activeBenefit === index;
            return <li key={point} ref={(node) => { if (node) benefitRefs.current[index] = node; }}>
              <button type="button" onPointerEnter={() => activate(index)} onFocus={() => activate(index)} onClick={() => activate(index)} onPointerLeave={resetInteraction} onBlur={resetInteraction} aria-pressed={active} className={`group relative flex min-h-[64px] w-full items-center gap-4 overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${active ? 'border-[#0B0F0D] bg-[#0B0F0D] text-white shadow-[0_18px_40px_rgba(11,15,13,.18)] lg:translate-x-2' : 'border-[#0B0F0D]/[.08] bg-white text-[#0B0F0D] hover:border-[#16A34A]/40'}`}>
                <span aria-hidden="true" className={`font-mono text-xs font-bold tracking-[.12em] ${active ? 'text-[#B6F23D]' : 'text-[#16A34A]/60'}`}>{String(index + 1).padStart(2, '0')}</span>
                <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl transition-all duration-300 ${active ? 'bg-[#16A34A] text-[#0B0F0D]' : 'bg-[#16A34A]/10 text-[#16A34A]'}`}><MapPin className="size-[17px]"/></span>
                <span className="flex-1 text-[16px] font-semibold leading-snug sm:text-[17px]">{point}</span>
                <ArrowUpRight aria-hidden="true" className={`size-5 shrink-0 transition-all duration-300 ${active ? 'text-[#B6F23D] opacity-100' : 'text-[#0B0F0D]/25 opacity-0 group-hover:opacity-100'}`} />
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-transparent"><span data-benefit-bar={index} className={`block h-full origin-left bg-gradient-to-r from-[#16A34A] to-[#B6F23D] ${active ? '' : 'scale-x-0'}`} /></span>
              </button>
            </li>;
          })}</ul>
        </div>
        <div className="lg:col-span-6">
          <div className="relative mx-auto w-full max-w-[560px]">
            <LocalMap activeBenefit={activeBenefit} mapRef={mapRef}/>
            {activePin && activePoint && <div aria-hidden="true" key={activeBenefit} data-map-callout className="pointer-events-none absolute z-10" style={{ left: `${activePin[0] / 5}%`, top: `${activePin[1] / 5}%`, transform: `translate(${activePin[0] < 150 ? '-18%' : activePin[0] > 350 ? '-82%' : '-50%'}, ${activePin[1] < 120 ? '18px' : 'calc(-100% - 26px)'})` }}>
              <span className="flex items-center gap-2 whitespace-nowrap rounded-full bg-[#0B0F0D] px-3.5 py-2 text-[12px] font-bold text-white shadow-[0_12px_30px_rgba(11,15,13,.3)] sm:text-[13px]"><span className="size-2 rounded-full bg-[#B6F23D] shadow-[0_0_10px_rgba(182,242,61,.8)]" />{activePoint}</span>
            </div>}
            <div aria-hidden="true" className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#0B0F0D]/10 bg-white px-3 py-2 shadow-[0_10px_28px_rgba(11,15,13,.12)]">
              {content.why.points.map((point, index) => <span key={point} className={`h-1.5 rounded-full transition-all duration-300 ${activeBenefit === index ? 'w-6 bg-[#16A34A]' : 'w-1.5 bg-[#0B0F0D]/20'}`} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function OfflineApproach({ content }: { content: OfflineMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const routeRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const desktopFillRef = useRef<HTMLDivElement>(null);
  const desktopBusRef = useRef<HTMLDivElement>(null);
  const mobileFillRef = useRef<HTMLDivElement>(null);
  const mobileBusRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    const cards = gsap.utils.toArray<HTMLDivElement>('[data-approach-card]', sectionRef.current);
    const stations = gsap.utils.toArray<HTMLSpanElement>('[data-approach-station]', sectionRef.current);
    if (reducedMotion) {
      gsap.set([...cards, ...stations], { opacity: 1, y: 0, scale: 1, clearProps: 'transform' });
      gsap.set([desktopFillRef.current, mobileFillRef.current].filter(Boolean), { scaleX: 1, scaleY: 1, transformOrigin: 'left center' });
      gsap.set([desktopBusRef.current, mobileBusRef.current].filter(Boolean), { left: '100%', top: '100%' });
      return;
    }
    const route = routeRef.current;
    const pinTarget = pinRef.current;
    if (!route || !pinTarget || !cards.length || !stations.length) return;
    // Desktop: pin heading + route together so the title stays on screen while the 7 steps animate.
    // Mobile: the stacked steps are taller than the screen, so only the route is pinned.
    const pinned = window.matchMedia('(min-width: 1024px)').matches ? pinTarget : route;
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: pinned,
        start: () => {
          const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
          return `top top+=${Math.ceil(headerHeight + 12)}`;
        },
        end: () => `+=${Math.round(window.innerHeight * 1.4)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    const wideFill = desktopFillRef.current;
    const smallFill = mobileFillRef.current;
    const wideBus = desktopBusRef.current;
    const smallBus = mobileBusRef.current;
    if (wideFill) timeline.fromTo(wideFill, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.inOut', transformOrigin: 'left center' }, 0);
    if (smallFill) timeline.fromTo(smallFill, { scaleY: 0 }, { scaleY: 1, duration: 1, ease: 'power2.inOut', transformOrigin: 'top center' }, 0);
    if (wideBus) timeline.fromTo(wideBus, { left: '0%' }, { left: '100%', duration: 1, ease: 'power2.inOut' }, 0);
    if (smallBus) timeline.fromTo(smallBus, { top: '0%' }, { top: '100%', duration: 1, ease: 'power2.inOut' }, 0);
    cards.forEach((card, index) => {
      const at = (index % content.approach.steps.length) / content.approach.steps.length;
      timeline.fromTo(card, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1, ease: 'expo.out' }, at);
    });
    stations.forEach((station, index) => {
      const at = (index % content.approach.steps.length) / content.approach.steps.length;
      timeline.fromTo(station, { scale: 0.72, backgroundColor: ink }, { scale: 1, backgroundColor: green, duration: 0.08, ease: 'back.out(1.6)' }, at);
    });
    return () => timeline.scrollTrigger?.kill();
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });

  return <section ref={sectionRef} aria-labelledby="offline-approach-title" className="section-y relative overflow-x-clip bg-[#0B0F0D] text-white">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22C55E]/35 to-transparent"/>
    <div ref={pinRef} className="site-container"><SectionHeading dark id="offline-approach-title" title={<>Our Offline Marketing <Accent>Approach</Accent></>} text={content.approach.text} />
      <div ref={routeRef} className="relative mt-10 lg:mt-12">
      <div className="relative hidden min-h-[clamp(300px,calc(100svh-400px),410px)] lg:block">
        <div aria-hidden="true" className="absolute inset-x-[7.14%] top-1/2 z-0 h-[6px] -translate-y-1/2 rounded-full bg-white/[.12]"><div ref={desktopFillRef} className="h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#16A34A] to-[#B6F23D]"/></div>
        <div aria-hidden="true" className="absolute inset-x-[7.14%] top-1/2 z-20 h-9 -translate-y-1/2"><div ref={desktopBusRef} className="absolute left-0 top-1/2 grid h-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#22C55E]/60 bg-[#0B0F0D] px-3 shadow-[0_0_24px_rgba(34,197,94,.4)]"><Image src="/Logo-Light.webp" alt="" width={96} height={16} className="h-[15px] w-auto max-w-none" /></div></div>
        <ol className="relative grid min-h-[clamp(300px,calc(100svh-400px),410px)] list-none grid-cols-7">
          {content.approach.steps.map((step,index) => <li key={step} className="relative z-10 grid min-w-0 grid-rows-[1fr_34px_1fr]">
            <div data-approach-card className={`relative ${index%2===0?'row-start-1 self-end pb-4':'row-start-3 self-start pt-4'} ${index%2===0?'border-b':'border-t'} border-[#22C55E]/35`}><p data-n={`0${index+1}`} className="text-[clamp(1.05rem,.95rem + .6vw,1.35rem)] font-bold leading-snug text-white before:mb-2 before:block before:font-mono before:text-xs before:tracking-[.16em] before:text-[#22C55E] before:content-[attr(data-n)]">{step}</p></div>
            <span data-approach-station aria-hidden="true" className="relative z-10 row-start-2 mx-auto mt-[3px] size-7 rounded-full border-[3px] border-white bg-[#0B0F0D] shadow-[0_0_0_5px_rgba(11,15,13,.8)]"/>
          </li>)}
        </ol>
        <div aria-hidden="true" className="absolute -right-1 top-1/2 z-10 -translate-y-1/2 text-[#B6F23D]"><ArrowUpRight className="size-5"/></div>
      </div>
      <div className="relative lg:hidden">
        <div aria-hidden="true" className="absolute bottom-8 left-[17px] top-8 w-[6px] overflow-hidden rounded-full bg-white/[.12]"><div ref={mobileFillRef} className="h-full w-full origin-top scale-y-0 rounded-full bg-gradient-to-b from-[#16A34A] to-[#B6F23D]"/></div>
        <div aria-hidden="true" className="absolute left-[3px] top-0 z-20 h-[calc(100%-2rem)] w-9"><div ref={mobileBusRef} className="absolute left-1/2 top-0 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#22C55E]/60 bg-white p-0.5 shadow-[0_0_24px_rgba(34,197,94,.4)]"><Image src="/favicon.png" alt="" width={32} height={32} className="size-full" /></div></div>
        <ol className="relative grid list-none gap-0">
          {content.approach.steps.map((step,index) => <li key={step} className="relative grid min-h-[clamp(5.25rem,12svh,7rem)] grid-cols-[38px_1fr] gap-4 pb-6 last:min-h-[clamp(4rem,9svh,5rem)] last:pb-0">
            <span data-approach-station aria-hidden="true" className="relative z-10 mt-1 size-8 rounded-full border-[3px] border-white bg-[#0B0F0D] shadow-[0_0_0_5px_rgba(11,15,13,.8)]"/>
            <div data-approach-card className="border-l border-[#22C55E]/35 pl-4"><p data-n={`0${index+1}`} className="text-[clamp(1.05rem,.95rem + .6vw,1.35rem)] font-bold leading-snug text-white before:mb-1.5 before:block before:font-mono before:text-xs before:tracking-[.16em] before:text-[#22C55E] before:content-[attr(data-n)]">{step}</p></div>
          </li>)}
        </ol>
      </div>
      </div>
    </div>
  </section>;
}

const offerKinds = ['printing','lift','vehicle','hoarding','ground','retail','merchandise'] as const;
const offerIcons = [Printer, Building2, CarFront, Presentation, Megaphone, Store, Gift];

// Bento layout on large screens: wide, small / small, small, small / small, wide.
const offerSpans = ['lg:col-span-2', '', '', '', '', '', 'lg:col-span-2'];

function OfferCard({ content, index }: { content: OfflineMarketingContent; index: number }) {
  const item = content.offer.items[index];
  const media = offlineMarketingMedia[index];
  const Icon = offerIcons[index];
  const wide = offerSpans[index] !== '';
  const [photoFailed, setPhotoFailed] = useState(false);
  return <article data-offer-card className={`group/offer relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[28px] ${wide ? 'lg:flex-row' : ''} border border-[#0B0F0D]/[.08] bg-white shadow-[0_14px_40px_rgba(11,15,13,.06)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#16A34A]/45 hover:shadow-[0_26px_60px_rgba(11,15,13,.14)]`}>
    <div data-offer-panel className={`relative isolate m-2.5 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#12311F] via-[#14271B] to-[#0B0F0D] aspect-[16/10] ${wide ? 'lg:aspect-auto lg:min-h-[280px] lg:w-[56%] lg:shrink-0' : ''}`}>
      <div data-offer-visual className="absolute inset-0 transition-transform duration-700 ease-out group-hover/offer:scale-[1.06]">
        {!media.photo || photoFailed ? <StreetServiceIllustration kind={offerKinds[index]} className="h-full w-full"/> : <Image src={media.photo} fill alt="" sizes="(min-width:1024px) 40vw, 100vw" style={{ objectFit: 'cover', objectPosition: media.focalPoint }} onError={() => setPhotoFailed(true)}/>}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,13,.55),transparent_55%)]"/>
      <span aria-hidden="true" className="absolute left-4 top-4 z-10 rounded-full border border-white/25 bg-black/30 px-3 py-1 font-mono text-xs font-semibold tracking-[.14em] text-white backdrop-blur-md">{String(index + 1).padStart(2, '0')}</span>
      <span aria-hidden="true" className="absolute bottom-4 left-4 z-10 grid size-12 place-items-center rounded-2xl bg-[#16A34A] text-[#0B0F0D] shadow-[0_10px_30px_rgba(22,163,74,.45)] transition-transform duration-500 group-hover/offer:rotate-[-8deg] group-hover/offer:scale-110"><Icon className="size-6" strokeWidth={1.8}/></span>
      <span aria-hidden="true" className="absolute bottom-4 right-4 z-10 grid size-10 translate-y-2 place-items-center rounded-full bg-[#B6F23D] text-[#0B0F0D] opacity-0 transition-all duration-300 group-hover/offer:translate-y-0 group-hover/offer:opacity-100"><ArrowUpRight className="size-5"/></span>
    </div>
    <div className={`flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 ${wide ? 'lg:justify-center lg:px-8 lg:py-8' : ''}`}>
      <h3 data-offer-title className={`font-display font-extrabold leading-[1.15] tracking-[-.02em] text-[#0B0F0D] ${wide ? 'text-[clamp(1.35rem,1.1rem + 1vw,1.85rem)]' : 'text-[clamp(1.2rem,1rem + .6vw,1.45rem)]'}`}>{item.title}</h3>
      <p data-offer-copy className="mb-5 mt-2.5 text-[15px] leading-[1.65] text-[#5B6B63] sm:text-base">{item.text}</p>
      <span data-offer-rule aria-hidden="true" className={`mt-auto block ${wide ? 'lg:mt-0' : ''} h-[3px] w-10 origin-left rounded-full bg-[#16A34A] transition-[width] duration-500 group-hover/offer:w-24`}/>
    </div>
  </article>;
}

function OfflineOffer({ content }: { content: OfflineMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    const heading = sectionRef.current?.querySelector<HTMLElement>('[data-offer-heading]');
    const introCopy = sectionRef.current?.querySelector<HTMLElement>('[data-offer-intro-copy]');
    const cards = gsap.utils.toArray<HTMLElement>('[data-offer-card]', sectionRef.current);
    if (reducedMotion) {
      gsap.set([...cards, heading, introCopy].filter(Boolean), { opacity: 1, clearProps: 'all' });
      return;
    }
    if (heading) gsap.fromTo(heading, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out', scrollTrigger: { trigger: heading, start: 'top 88%', once: true } });
    if (introCopy) gsap.fromTo(introCopy, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.62, delay: 0.08, ease: 'expo.out', scrollTrigger: { trigger: introCopy, start: 'top 90%', once: true } });
    cards.forEach((card, index) => {
      const panel = card.querySelector<HTMLElement>('[data-offer-panel]');
      const visual = card.querySelector<HTMLElement>('[data-offer-visual]');
      const intro = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 90%', once: true }, delay: (index % 3) * 0.08 });
      intro.fromTo(card, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, 0);
      if (panel) intro.fromTo(panel, { clipPath: 'inset(0 0 100% 0 round 22px)' }, { clipPath: 'inset(0 0 0% 0 round 22px)', duration: 0.8, ease: 'expo.out' }, 0.05);
      if (visual) intro.fromTo(visual, { scale: 1.15 }, { scale: 1, duration: 1, ease: 'expo.out', clearProps: 'transform' }, 0.05);
    });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <section ref={sectionRef} aria-labelledby="offline-offer-title" className="section-y relative overflow-hidden bg-[#F6FAF7] text-[#0B0F0D]">
    <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-40 size-[480px] rounded-full bg-[#16A34A]/[.07] blur-[120px]"/>
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-20 size-[420px] rounded-full bg-[#B6F23D]/[.12] blur-[110px]"/>
    <div className="site-container relative"><SectionHeading id="offline-offer-title" titleProps={{ 'data-offer-heading': true }} title={<>What We <Accent>Offer</Accent></>} text={content.offer.text} textProps={{ 'data-offer-intro-copy': true }} />
      <ul className="mt-10 grid list-none grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">{content.offer.items.map((_,index) => <li key={offerKinds[index]} className={`min-w-0 ${offerSpans[index]} ${index === content.offer.items.length - 1 ? 'sm:col-span-2' : ''}`}><OfferCard content={content} index={index}/></li>)}</ul>
    </div>
  </section>;
}

export function OfflineMarketingPage({ content, onSelectIndustry }: { content: OfflineMarketingContent; onSelectIndustry: (name: string) => void }) {
  useEffect(() => {
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    const frame = requestAnimationFrame(refresh);
    if (document.fonts?.ready) document.fonts.ready.then(refresh);
    return () => { alive = false; cancelAnimationFrame(frame); };
  }, []);
  const sectionRegistry = {
    hero: () => <OfflineHero key="hero" content={content}/> ,
    why: () => <OfflineWhy key="why" content={content}/> ,
    approach: () => <OfflineApproach key="approach" content={content}/> ,
    offer: () => <AmbientZone key="offer"><OfflineOffer content={content}/></AmbientZone> ,
    whyLeadsGrow: () => <AboutStory key="whyLeadsGrow" compact /> ,
    industries: () => <Industries key="industries" onSelectIndustry={onSelectIndustry}/> ,
    cta: () => <ServiceCTA key="cta" content={content} locationMotif/> ,
  };
  return <>{content.sections.map((section) => sectionRegistry[section]())}</>;
}

