'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, CarFront, Gift, MapPin, Megaphone, Printer, Store, Building2 } from 'lucide-react';
import { AboutStory } from '@/components/sections/about/AboutStory';
import { Industries } from '@/components/sections/Industries';
import type { OfflineMarketingContent } from '@/data/servicePages/offline-marketing';
import { offlineMarketingMedia } from '@/data/servicePages/offline-marketing.media';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins, ScrollTrigger } from '@/lib/gsap-register';
import { ServiceCTA } from './ServiceSections';
import { ServiceBreadcrumb } from './ServiceBreadcrumb';
import { AmbientZone } from './ambient/AmbientZone';
import { Eyebrow } from './ServiceUI';
import { AutoRickshaw, Billboard, Bus, Leaflet, LiftDoors, Person, ShopFront, SkylineLayer, StreetPin, StreetServiceIllustration } from './mockups/street/StreetKit';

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
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    const section = sectionRef.current;
    const lines = titleRef.current?.querySelectorAll<HTMLElement>('[data-hero-line]');
    if (!section || !lines?.length || reducedMotion) return;
    const timeline = gsap.timeline({ delay: 0.1, scrollTrigger: { trigger: section, start: 'top 85%', once: true } });
    timeline.fromTo(lines, { yPercent: 110, rotateX: 40, opacity: 0, transformOrigin: '50% 100%' }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.72, stagger: 0.15, ease: 'expo.out' });
    timeline.fromTo(lines[2], { color: ink }, { color: brightGreen, duration: 0.4, ease: 'power2.inOut' }, '+=.1');
    return () => timeline.scrollTrigger?.kill();
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <section ref={sectionRef} aria-labelledby="offline-hero-title" className="offline-hero relative isolate overflow-hidden bg-[#0B0F0D] pb-10 pt-[148px] text-white sm:pb-14 sm:pt-[164px] lg:min-h-[100svh] lg:pb-12 lg:pt-[180px] [@media(max-height:520px)_and_(orientation:landscape)]:min-h-0">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-[18%] h-[30rem] w-[30rem] rounded-full bg-[#16A34A]/10 blur-[130px]"/>
    <div className="relative mx-auto grid w-[90%] max-w-7xl items-center gap-x-8 gap-y-7 lg:grid-cols-12 lg:gap-x-10">
      <div className="relative z-10 lg:col-span-7"><ServiceBreadcrumb current={content.hero.eyebrow}/><h1 ref={titleRef} id="offline-hero-title" className="mt-7 max-w-none font-display text-[clamp(2.1rem,9.5vw,3rem)] font-extrabold leading-[1.02] tracking-[-.035em] sm:text-[clamp(2.6rem,5.8vw,5.4rem)] lg:text-[clamp(2.6rem,5vw,4rem)]">
        <span data-hero-line className="block lg:whitespace-nowrap">Connect with People</span><span data-hero-line className="block text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,.82)]">Beyond the</span><span data-hero-line className="block bg-gradient-to-r from-[#22C55E] via-[#4ADE80] to-[#B6F23D] bg-clip-text text-transparent">Digital World</span>
      </h1><p className="mt-6 hidden max-w-[36em] text-[18px] leading-[1.7] text-white/[.72] sm:text-[19px] lg:block">{content.hero.text}</p></div>
      <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2"><StreetHeroScene reducedMotion={reducedMotion}/></div>
      <p className="text-base leading-[1.7] text-white/[.72] sm:text-lg lg:hidden">{content.hero.text}</p>
    </div>
  </section>;
}

function LocalMap({ activeBenefit, mapRef }: { activeBenefit: number | null; mapRef: RefObject<SVGSVGElement | null> }) {
  const pins = [[82,164],[418,164],[411,354],[88,354],[174,72],[326,72]] as const;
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
    const start = () => { if (visible && !document.hidden && !interacting && !timer) timer = setInterval(() => setActiveBenefit((index) => ((index ?? -1) + 1) % content.why.points.length), 2000); };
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
  }, [activeBenefit, reducedMotion]);

  const activate = (index: number) => { setActiveBenefit(index); setInteracting(true); };
  const resetInteraction = () => setInteracting(false);
  return <section ref={sectionRef} aria-labelledby="offline-why-title" className="relative overflow-hidden bg-[#F6FAF7] py-20 text-[#0B0F0D] sm:py-24 lg:py-28">
    <div className="mx-auto w-[90%] max-w-[1280px]">
      <div className="grid items-start gap-9 lg:grid-cols-12 lg:gap-12"><div className="lg:col-span-5"><h2 id="offline-why-title" className="font-display text-[clamp(1.9rem,4vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-.04em]">Why <span className="relative inline-block"><span className="relative z-10">Offline Marketing?</span><span data-highlighter aria-hidden="true" className="absolute inset-x-0 bottom-[.04em] -z-0 h-[.28em] origin-left scale-x-0 bg-[#B6F23D]/60"/></span></h2><p ref={copyRef} className="mt-6 max-w-[34em] text-base leading-[1.75] text-[#5B6B63] sm:text-lg">{content.why.text.split(/(\s+)/).map((part, index) => /\s+/.test(part) ? part : <span data-map-word key={`${index}-${part}`}>{part}</span>)}</p></div>
        <div className="lg:col-span-7"><LocalMap activeBenefit={activeBenefit} mapRef={mapRef}/></div>
      </div>
      <ul className="mt-8 grid gap-0 sm:grid-cols-2 lg:grid-cols-3">{content.why.points.map((point,index) => <li key={point} ref={(node) => { if (node) benefitRefs.current[index] = node; }} className="border-t border-[#0B0F0D]/10"><button type="button" data-n={`0${index+1}`} onPointerEnter={() => activate(index)} onFocus={() => activate(index)} onClick={() => activate(index)} onPointerLeave={resetInteraction} onBlur={resetInteraction} aria-pressed={activeBenefit===index} className={`group flex min-h-[76px] w-full items-center gap-3 py-4 text-left text-[16px] font-semibold leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] sm:pr-4 sm:text-[17px] before:mr-1 before:font-mono before:text-xs before:tracking-[.12em] before:text-[#16A34A]/60 before:content-[attr(data-n)] ${activeBenefit===index?'text-[#0B0F0D]':'text-[#33433A] hover:text-[#0B0F0D]'}`}><span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl transition-all duration-300 ${activeBenefit===index?'bg-[#16A34A] text-[#0B0F0D] shadow-[0_0_20px_rgba(22,197,94,.22)]':'border border-[#16A34A]/20 text-[#16A34A]'}`}><MapPin className="size-[17px]"/></span>{point}</button></li>)}</ul>
    </div>
  </section>;
}

function OfflineApproach({ content }: { content: OfflineMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const routeRef = useRef<HTMLDivElement>(null);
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
    if (!route || !cards.length || !stations.length) return;
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: route,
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

  return <section ref={sectionRef} aria-labelledby="offline-approach-title" className="relative overflow-x-clip bg-[#0B0F0D] py-20 text-white sm:py-24 lg:py-28">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22C55E]/35 to-transparent"/>
    <div className="mx-auto w-[90%] max-w-[1280px]"><h2 id="offline-approach-title" className="font-display text-[clamp(1.9rem,4vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-.04em]">Our Offline Marketing <span className="bg-gradient-to-r from-[#22C55E] to-[#B6F23D] bg-clip-text text-transparent">Approach</span></h2><p className="mt-5 max-w-[46em] text-base leading-[1.75] text-white/[.72] sm:text-lg">{content.approach.text}</p>
      <div ref={routeRef} className="relative mt-10 lg:mt-12">
      <div className="relative hidden min-h-[410px] lg:block">
        <div aria-hidden="true" className="absolute inset-x-[7.14%] top-1/2 z-0 h-[6px] -translate-y-1/2 rounded-full bg-white/[.12]"><div ref={desktopFillRef} className="h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#16A34A] to-[#B6F23D]"/></div>
        <div aria-hidden="true" className="absolute inset-x-[7.14%] top-1/2 z-20 h-9 -translate-y-1/2"><div ref={desktopBusRef} className="absolute left-0 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border border-[#0B0F0D] bg-[#B6F23D] shadow-[0_0_24px_rgba(182,242,61,.38)]"><svg viewBox="0 0 58 42" className="h-7 w-8"><Bus/></svg></div></div>
        <ol className="relative grid min-h-[410px] list-none grid-cols-7">
          {content.approach.steps.map((step,index) => <li key={step} className="relative z-10 grid min-w-0 grid-rows-[1fr_34px_1fr]">
            <div data-approach-card className={`relative ${index%2===0?'row-start-1 self-end pb-4':'row-start-3 self-start pt-4'} ${index%2===0?'border-b':'border-t'} border-[#22C55E]/35`}><p data-n={`0${index+1}`} className="text-[clamp(1.05rem,.95rem + .6vw,1.35rem)] font-bold leading-snug text-white before:mb-2 before:block before:font-mono before:text-xs before:tracking-[.16em] before:text-[#22C55E] before:content-[attr(data-n)]">{step}</p></div>
            <span data-approach-station aria-hidden="true" className="relative z-10 row-start-2 mx-auto mt-[3px] size-7 rounded-full border-[3px] border-white bg-[#0B0F0D] shadow-[0_0_0_5px_rgba(11,15,13,.8)]"/>
          </li>)}
        </ol>
        <div aria-hidden="true" className="absolute -right-1 top-1/2 z-10 -translate-y-1/2 text-[#B6F23D]"><ArrowUpRight className="size-5"/></div>
      </div>
      <div className="relative lg:hidden">
        <div aria-hidden="true" className="absolute bottom-8 left-[17px] top-8 w-[6px] overflow-hidden rounded-full bg-white/[.12]"><div ref={mobileFillRef} className="h-full w-full origin-top scale-y-0 rounded-full bg-gradient-to-b from-[#16A34A] to-[#B6F23D]"/></div>
        <div aria-hidden="true" className="absolute left-[3px] top-0 z-20 h-[calc(100%-2rem)] w-9"><div ref={mobileBusRef} className="absolute left-1/2 top-0 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border border-[#0B0F0D] bg-[#B6F23D] shadow-[0_0_24px_rgba(182,242,61,.38)]"><svg viewBox="0 0 58 42" className="h-7 w-8"><Bus/></svg></div></div>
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
const offerIcons = [Printer, Building2, CarFront, Building2, Megaphone, Store, Gift];

function OfferRow({ content, index }: { content: OfflineMarketingContent; index: number }) {
  const item = content.offer.items[index];
  const media = offlineMarketingMedia[index];
  const Icon = offerIcons[index];
  const [photoFailed, setPhotoFailed] = useState(false);
  return <article data-offer-row className="group/offer grid items-center gap-6 sm:gap-8 lg:min-h-[clamp(320px,38vw,460px)] lg:grid-cols-12 lg:gap-10">
    <div data-offer-panel className={`amb-shimmer group relative isolate aspect-[16/10] min-w-0 overflow-hidden rounded-[26px] border border-[#0B0F0D]/10 bg-gradient-to-br from-[#12311F] via-[#14271B] to-[#0B0F0D] shadow-[0_22px_60px_rgba(11,15,13,.12)] sm:rounded-[32px] lg:col-span-7 ${index%2===1?'lg:col-start-6 lg:row-start-1':''}`}>
      <div data-offer-visual className="absolute -inset-y-[6%] inset-x-0 transition-transform duration-700 group-hover:scale-[1.05]">
        {!media.photo || photoFailed ? <StreetServiceIllustration kind={offerKinds[index]} className="h-full w-full"/> : <Image src={media.photo} fill alt="" sizes="(min-width:1024px) 58vw, 100vw" style={{ objectFit: 'cover', objectPosition: media.focalPoint, filter: 'saturate(.92) contrast(1.04)' }} onError={() => setPhotoFailed(true)}/>}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,13,.42),transparent_45%)] mix-blend-multiply"/><div aria-hidden="true" className="absolute inset-0 bg-[#16A34A]/[.08] mix-blend-soft-light"/>
      <span aria-hidden="true" data-n={`0${index+1}`} className="absolute left-4 top-4 z-10 grid size-12 place-items-center rounded-full border border-white/30 bg-white/[.16] font-mono text-sm font-semibold text-white shadow-sm backdrop-blur-[10px] before:content-[attr(data-n)] sm:left-6 sm:top-6 sm:size-14"/>
      <span aria-hidden="true" className="absolute bottom-4 right-4 z-10 grid size-10 place-items-center rounded-2xl border border-white/30 bg-white/[.16] text-white shadow-sm backdrop-blur-[10px] transition-all duration-300 group-hover:rotate-[-6deg] group-hover:bg-[#B6F23D] group-hover:text-[#0B0F0D] sm:bottom-6 sm:right-6 sm:size-14"><Icon className="size-[18px] sm:size-6"/></span>
    </div>
    <div className={`min-w-0 lg:col-span-5 ${index%2===1?'lg:col-start-1 lg:row-start-1 lg:pl-4':''}`}><h3 data-offer-title className="max-w-[20ch] font-display text-[clamp(1.6rem,1.1rem + 2vw,2.6rem)] font-extrabold leading-[1.1] tracking-[-.02em] text-[#0B0F0D]">{item.title}</h3><span data-offer-rule aria-hidden="true" className="mt-4 block h-[3px] w-14 origin-left rounded-full bg-[#16A34A] transition-[width] duration-500 group-hover/offer:w-[120px]"/><p data-offer-copy className="mt-4 max-w-[30em] text-base leading-[1.65] text-[#5B6B63] sm:text-[17px] lg:text-[18px]">{item.text}</p></div>
  </article>;
}

function OfflineOffer({ content }: { content: OfflineMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    const heading = sectionRef.current?.querySelector<HTMLElement>('[data-offer-heading]');
    const introCopy = sectionRef.current?.querySelector<HTMLElement>('[data-offer-intro-copy]');
    const rows = gsap.utils.toArray<HTMLElement>('[data-offer-row]', sectionRef.current);
    if (reducedMotion) {
      gsap.set(rows, { opacity: 1, clearProps: 'all' });
      if (heading) gsap.set(heading, { opacity: 1, y: 0, clearProps: 'all' });
      if (introCopy) gsap.set(introCopy, { opacity: 1, y: 0, clearProps: 'all' });
      return;
    }
    if (heading) gsap.fromTo(heading, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out', scrollTrigger: { trigger: heading, start: 'top 88%', once: true } });
    if (introCopy) gsap.fromTo(introCopy, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.62, delay: 0.08, ease: 'expo.out', scrollTrigger: { trigger: introCopy, start: 'top 90%', once: true } });
    rows.forEach((row, index) => {
      const panel = row.querySelector<HTMLElement>('[data-offer-panel]');
      const visual = row.querySelector<HTMLElement>('[data-offer-visual]');
      const serviceArt = row.querySelector<SVGElement>('[data-service-art]');
      const title = row.querySelector<HTMLElement>('[data-offer-title]');
      const rule = row.querySelector<HTMLElement>('[data-offer-rule]');
      const copy = row.querySelector<HTMLElement>('[data-offer-copy]');
      const fromSide = index % 2 === 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
      const intro = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } });
      if (panel) intro.fromTo(panel, { clipPath: fromSide, opacity: 0 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, duration: 0.72, ease: 'expo.out' }, 0);
      if (visual) intro.fromTo(visual, { scale: 1.08 }, { scale: 1, duration: 0.9, ease: 'expo.out' }, 0);
      if (serviceArt) intro.fromTo(serviceArt, { y: 14, rotate: -1.5, scale: 0.96, transformOrigin: '50% 55%' }, { y: 0, rotate: 0, scale: 1, duration: 0.82, ease: 'back.out(1.25)' }, 0.12);
      if (title) intro.fromTo(title, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'expo.out' }, 0.2);
      if (rule) intro.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.48, ease: 'power2.inOut' }, 0.4);
      if (copy) intro.fromTo(copy, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, 0.34);
      if (visual && window.matchMedia('(min-width: 768px)').matches) gsap.to(visual, { yPercent: index % 2 ? 2.4 : -2.4, ease: 'none', scrollTrigger: { trigger: row, start: 'top 85%', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
    });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <section ref={sectionRef} aria-labelledby="offline-offer-title" className="relative overflow-hidden bg-[#F6FAF7] py-20 text-[#0B0F0D] sm:py-24 lg:py-28">
    <div className="mx-auto w-[90%] max-w-[1280px]"><h2 data-offer-heading id="offline-offer-title" className="font-display text-[clamp(2rem,4.1vw,3.5rem)] font-extrabold leading-[1.08] tracking-[-.04em]">What We <span className="text-[#16A34A]">Offer</span></h2><p data-offer-intro-copy className="mt-5 max-w-[46em] text-base leading-[1.75] text-[#5B6B63] sm:text-lg">{content.offer.text}</p>
      <ul className="mt-10 grid list-none gap-10 sm:mt-12 sm:gap-12 lg:mt-14 lg:gap-14">{content.offer.items.map((_,index) => <li key={offerKinds[index]}><OfferRow content={content} index={index}/></li>)}</ul>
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
    whyLeadsGrow: () => <AboutStory key="whyLeadsGrow"/> ,
    industries: () => <Industries key="industries" onSelectIndustry={onSelectIndustry}/> ,
    cta: () => <ServiceCTA key="cta" content={content} locationMotif/> ,
  };
  return <>{content.sections.map((section) => sectionRegistry[section]())}</>;
}

