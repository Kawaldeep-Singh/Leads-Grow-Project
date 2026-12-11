'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useGSAP } from '@gsap/react';
import { ChartNoAxesCombined, Compass, Lightbulb, Crosshair, FileChartColumnIncreasing, PanelsTopLeft, PenLine, Settings2, WalletCards, Megaphone, ChartSpline } from 'lucide-react';
import { AboutStory } from '@/components/sections/about/AboutStory';
import { Industries } from '@/components/sections/Industries';
import type { PerformanceMarketingContent } from '@/data/servicePages/performance-marketing';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins, ScrollTrigger } from '@/lib/gsap-register';
import { ServicePageHero } from './ServicePageHero';
import { Accent, SectionHeading } from './SectionHeading';
import { DashWindow, Donut, FunnelMini, Gauge, KpiTile, LineChart, PlatformVisual, Target } from './mockups/dashboard/DashboardKit';
import { PlatformsViewToggle, type PlatformsView } from './PlatformsViewToggle';
import { PerformancePlatformsV2 } from './PerformancePlatformsV2';

const ink = '#0B0F0D';
const green = '#22C55E';
const lime = '#B6F23D';

function PerformanceHero({ content }: { content: PerformanceMarketingContent }) {
  const visualRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [introReady, setIntroReady] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setIntroReady(true);
      return;
    }

    let started = false;
    let fallbackTimer: number | undefined;
    const start = () => {
      if (started) return;
      started = true;
      window.removeEventListener('leadsgrow:preloaderComplete', start);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      setIntroReady(true);
    };

    let isPreloaded = false;
    try {
      isPreloaded = sessionStorage.getItem('lg-preloaded') === 'true';
    } catch {
      // Ignore storage errors in restricted contexts
    }
    const navEntry =
      typeof performance !== 'undefined' && performance.getEntriesByType
        ? (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
        : undefined;
    const isReload = navEntry?.type === 'reload';

    if (isPreloaded && !isReload) {
      start();
    } else {
      window.addEventListener('leadsgrow:preloaderComplete', start, { once: true });
      fallbackTimer = window.setTimeout(start, 4500);
    }

    return () => {
      window.removeEventListener('leadsgrow:preloaderComplete', start);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, [reducedMotion]);

  useGSAP(() => {
    registerGsapPlugins();
    const section = visualRef.current;
    if (!section || reducedMotion || !introReady) return;
    const kpis = gsap.utils.toArray<HTMLElement>('[data-pm-kpi]', section);
    const chart = section.querySelector<SVGPathElement>('.pm-chart-line');
    const area = section.querySelector<SVGPathElement>('.pm-chart-area');
    const needle = section.querySelector<SVGPathElement>('.pm-gauge-needle');
    const donuts = gsap.utils.toArray<SVGCircleElement>('.pm-donut-segment', section);
    const dart = section.querySelector<SVGPathElement>('.pm-dart');
    const hit = section.querySelector<SVGCircleElement>('.pm-target-hit');
    const dashboard = dashboardRef.current;
    const timeline = gsap.timeline({ delay: .15 });
    if (kpis.length) timeline.fromTo(kpis, { y: 22, scale: .92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .48, stagger: .11, ease: 'back.out(1.5)' }, .25);
    if (chart) {
      const length = chart.getTotalLength();
      gsap.set(chart, { strokeDasharray: length, strokeDashoffset: length });
      timeline.to(chart, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' }, .65);
    }
    if (area) timeline.fromTo(area, { opacity: 0 }, { opacity: 1, duration: .5 }, .85);
    if (needle) timeline.fromTo(needle, { rotation: -48, transformOrigin: '70px 68px' }, { rotation: 0, duration: .72, ease: 'elastic.out(1,.6)' }, 1.1);
    if (donuts.length) timeline.fromTo(donuts, { strokeDasharray: '0 214' }, { strokeDasharray: (index) => index === 0 ? '88 214' : '58 214', duration: .48, stagger: .15, ease: 'power2.inOut' }, 1.25);
    if (dart) timeline.fromTo(dart, { x: -80, y: -35, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .58, ease: 'power2.inOut' }, 1.65);
    if (hit) timeline.fromTo(hit, { scale: .4, transformOrigin: '50% 50%' }, { scale: 1.7, duration: .24, yoyo: true, repeat: 1, ease: 'power2.out' }, 2.12);
    const rider = section.querySelector<SVGCircleElement>('.pm-chart-rider');
    let riderTween: gsap.core.Tween | undefined;
    if (chart && rider) {
      const length = chart.getTotalLength();
      const point = { progress: 0 };
      timeline.call(() => {
        riderTween = gsap.to(point, { progress: 1, duration: 8, repeat: -1, ease: 'none', onUpdate: () => {
          const p = chart.getPointAtLength(point.progress * length);
          gsap.set(rider, { attr: { cx: p.x, cy: p.y } });
        } });
      }, [], 2.45);
    }
    if (dashboard && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) {
      const xTo = gsap.quickTo(dashboard, 'rotationY', { duration: .8, ease: 'power2.out' });
      const yTo = gsap.quickTo(dashboard, 'rotationX', { duration: .8, ease: 'power2.out' });
      const move = (event: globalThis.PointerEvent) => {
        const bounds = dashboard.getBoundingClientRect();
        xTo(((event.clientX - bounds.left) / bounds.width - .5) * 8 - 10);
        yTo((.5 - (event.clientY - bounds.top) / bounds.height) * 8 + 4);
      };
      const leave = () => { xTo(-10); yTo(4); };
      dashboard.addEventListener('pointermove', move);
      dashboard.addEventListener('pointerleave', leave);
      return () => { timeline.kill(); riderTween?.kill(); dashboard.removeEventListener('pointermove', move); dashboard.removeEventListener('pointerleave', leave); };
    }
    return () => { timeline.kill(); riderTween?.kill(); };
  }, { scope: visualRef, dependencies: [introReady, reducedMotion], revertOnUpdate: true });

  return <ServicePageHero
    id="performance-hero-title"
    service={content.hero.eyebrow}
    lines={content.hero.lines}
    text={content.hero.text}
    visual={
      <div ref={visualRef} className="relative mx-auto w-full max-w-[570px] lg:max-w-none">
        <div ref={dashboardRef} className="hidden lg:block" style={{ transform: 'perspective(1400px) rotateY(-10deg) rotateX(4deg)', transformStyle: 'preserve-3d' }}>
          <DashWindow>
            <div className="grid grid-cols-3 gap-2.5"><KpiTile/><KpiTile/><KpiTile/></div>
            <div className="mt-3 grid grid-cols-[1.55fr_.8fr] gap-3">
              <div className="relative min-h-[190px] rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><LineChart className="absolute inset-0 h-full w-full p-3"/></div>
              <div className="flex flex-col gap-3"><div className="flex flex-1 items-center justify-center rounded-2xl border border-white/[.07] bg-white/[.025] p-2"><Gauge className="w-full"/></div><div className="flex flex-1 items-center justify-center rounded-2xl border border-white/[.07] bg-white/[.025] p-2"><Donut className="h-16 w-16"/></div></div>
            </div>
          </DashWindow>
          <div className="absolute -bottom-7 -right-7 grid size-24 place-items-center rounded-full border border-[#22C55E]/25 bg-[#0B0F0D]/90 shadow-[0_0_40px_rgba(34,197,94,.16)]"><Target className="size-[5.5rem]"/></div>
        </div>
          <div className="grid grid-cols-2 gap-3 lg:hidden">
          <DashWindow className="col-span-2"><div className="relative h-[170px] rounded-xl border border-white/[.07] bg-white/[.025]"><LineChart className="absolute inset-0 h-full w-full p-3"/></div></DashWindow>
            <div className="col-span-2 flex h-[84px] items-center justify-center rounded-2xl border border-white/[.08] bg-[#111815] p-2"><Gauge className="h-full w-full max-w-[190px]"/></div>
        </div>
      </div>
    }
  />;
}

function MetricVisual({ index }: { index: number }) {
  const base = 'h-[60px] w-full';
  if (index === 0) return <svg aria-hidden="true" viewBox="0 0 120 60" className={base}><circle cx="60" cy="30" r="24" fill="none" stroke={green} strokeOpacity=".24" strokeWidth="2"/><circle cx="60" cy="30" r="14" fill="none" stroke={green} strokeOpacity=".55" strokeWidth="2"/><circle cx="60" cy="30" r="4" fill={lime}/><path d="M60 2v14M60 44v14M32 30h14m28 0h14" stroke={ink} strokeOpacity=".55" strokeWidth="2"/><circle className="pm-metric-ping" cx="16" cy="17" r="3" fill={green}/><circle cx="102" cy="46" r="3" fill={green}/></svg>;
  if (index === 1) return <FunnelMini className={base}/>;
  if (index === 2) return <svg aria-hidden="true" viewBox="0 0 120 60" className={base}><path d="M15 52h92" stroke={ink} strokeOpacity=".15" strokeWidth="2"/><rect x="24" y="34" width="13" height="18" rx="3" fill={green}/><rect x="48" y="25" width="13" height="27" rx="3" fill="#16A34A"/><rect x="72" y="13" width="13" height="39" rx="3" fill={lime}/><path d="m27 26 28-9 20 1 26-12m-10 0 10 0-1 10" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (index === 3) return <LineChart className={`${base} rounded-lg bg-[#F6FAF7] p-1`}/>;
  if (index === 4) return <Donut className={`${base} p-1`}/>;
  return <div className="flex h-[60px] items-center gap-3"><Gauge className="h-full w-24"/><ChartNoAxesCombined aria-hidden="true" className="size-8 text-[#16A34A]"/></div>;
}

function PerformanceWhy({ content }: { content: PerformanceMarketingContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    const cards = cardRefs.current.filter(Boolean);
    if (reducedMotion || !cards.length) return;
    gsap.fromTo(cards, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: rootRef.current, start: 'top 85%', once: true } });
  }, { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <section ref={rootRef} aria-labelledby="performance-why-title" className="section-y relative overflow-hidden bg-[#F6FAF7] text-[#0B0F0D]">
    <div className="site-container">
      <SectionHeading id="performance-why-title" eyebrow={content.why.label} title={<>We Don’t Just Generate Leads. <Accent>We Grow Businesses.</Accent></>} text={content.why.text} />
      <div className="mt-10">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{content.why.points.map((point, index) => <li key={point} data-n={`0${index + 1}`} ref={(node) => { if (node) cardRefs.current[index] = node; }} className="group relative flex min-h-[132px] flex-col items-center justify-center overflow-hidden rounded-[22px] border border-[#0B0F0D]/[.08] bg-white p-4 pt-3 text-center shadow-[0_12px_28px_rgba(11,15,13,.04)] transition duration-300 before:absolute before:right-4 before:top-3 before:font-mono before:text-[11px] before:tracking-[.16em] before:text-[#0B0F0D]/30 before:content-[attr(data-n)] motion-safe:hover:-translate-y-1.5 motion-safe:hover:border-[#16A34A]/40 motion-safe:hover:shadow-[0_18px_34px_rgba(11,15,13,.1)] sm:min-h-[150px] sm:p-[22px]"><MetricVisual index={index}/><span className="mt-2 block px-5 text-[15px] font-semibold leading-snug sm:text-[17px]">{point}</span></li>)}</ul>
      </div>
    </div>
  </section>;
}

const approachIcons = [Lightbulb, Compass, Crosshair, WalletCards, PenLine, PanelsTopLeft, ChartSpline];
const DIAL_RADIUS = 92;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

function PerformanceApproach({ content }: { content: PerformanceMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<HTMLLIElement[]>([]);
  const lineFillRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();
  const steps = content.approach.points;
  const ActiveIcon = approachIcons[active];

  useGSAP(() => {
    registerGsapPlugins();
    const items = stepRefs.current.filter(Boolean);
    if (!items.length) return;
    // Each step becomes "active" while it crosses the middle of the screen.
    const triggers = items.map((item, index) => ScrollTrigger.create({
      trigger: item,
      start: 'top 58%',
      end: 'bottom 58%',
      onToggle: (self) => { if (self.isActive) setActive(index); },
    }));
    const list = items[0].parentElement;
    let fill: gsap.core.Tween | undefined;
    if (lineFillRef.current && list && !reducedMotion) {
      fill = gsap.fromTo(lineFillRef.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 58%', end: 'bottom 58%', scrub: 0.4 } });
    }
    if (!reducedMotion) gsap.fromTo(items, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 85%', once: true } });
    return () => { triggers.forEach((trigger) => trigger.kill()); fill?.scrollTrigger?.kill(); };
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });

  return <section ref={sectionRef} aria-labelledby="performance-approach-title" className="section-y relative isolate overflow-x-clip bg-[#0B0F0D] text-white">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22C55E]/45 to-transparent"/>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[.5] [background-image:linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_30%_40%,black_25%,transparent_75%)]"/>
    <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[520px] rounded-full bg-[#16A34A]/[.14] blur-[140px]"/>
    <div className="site-container">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: heading + live progress dial (sticky on desktop) */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[120px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/30 bg-[#16A34A]/10 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[.18em] text-[#4ADE80]"><span className="size-1.5 rounded-full bg-[#B6F23D]"/>{content.approach.eyebrow}</span>
            <h2 id="performance-approach-title" className="mt-5 font-display text-[clamp(1.9rem,1.3rem_+_2.4vw,3.2rem)] font-extrabold leading-[1.08] tracking-[-.03em]">{content.approach.title}</h2>
            <p className="mt-5 max-w-[34em] text-base leading-[1.75] text-white/65 sm:text-[17px]">{content.approach.text}</p>
            <div aria-hidden="true" className="mt-10 hidden items-center gap-7 lg:flex">
              <div className="relative grid size-[210px] shrink-0 place-items-center">
                <svg viewBox="0 0 210 210" className="absolute inset-0 size-full -rotate-90">
                  <circle cx="105" cy="105" r={DIAL_RADIUS} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="10"/>
                  <circle cx="105" cy="105" r={DIAL_RADIUS} fill="none" stroke="url(#approach-dial)" strokeWidth="10" strokeLinecap="round" strokeDasharray={DIAL_CIRCUMFERENCE} strokeDashoffset={DIAL_CIRCUMFERENCE * (1 - (active + 1) / steps.length)} className="transition-[stroke-dashoffset] duration-700 ease-out"/>
                  <defs><linearGradient id="approach-dial" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#16A34A"/><stop offset="1" stopColor="#B6F23D"/></linearGradient></defs>
                </svg>
                {steps.map((step, index) => { const angle = (index / steps.length) * 2 * Math.PI - Math.PI / 2; return <i key={step} className={`absolute size-2.5 rounded-full transition-colors duration-500 ${index <= active ? 'bg-[#B6F23D]' : 'bg-white/20'}`} style={{ left: `calc(50% + ${Math.cos(angle) * DIAL_RADIUS}px - 5px)`, top: `calc(50% + ${Math.sin(angle) * DIAL_RADIUS}px - 5px)` }}/>; })}
                <div className="grid place-items-center text-center">
                  <span key={active} className="grid size-14 place-items-center rounded-2xl bg-[#16A34A] text-[#0B0F0D] shadow-[0_0_40px_rgba(34,197,94,.45)]"><ActiveIcon className="size-7" strokeWidth={1.8}/></span>
                  <span className="mt-3 font-display text-3xl font-extrabold leading-none">{String(active + 1).padStart(2, '0')}<span className="text-base text-white/35"> / {String(steps.length).padStart(2, '0')}</span></span>
                </div>
              </div>
              <div className="min-w-0">
                <span className="font-mono text-[11px] uppercase tracking-[.18em] text-[#4ADE80]">Now in focus</span>
                <p className="mt-2 font-display text-xl font-bold leading-snug text-white">{steps[active]}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: the 7 steps on a progress rail */}
        <div className="relative lg:col-span-7">
          <div aria-hidden="true" className="absolute bottom-8 left-[27px] top-8 w-[2px] rounded-full bg-white/[.08] sm:left-[31px]"><span ref={lineFillRef} className="block h-full w-full origin-top rounded-full bg-gradient-to-b from-[#16A34A] to-[#B6F23D]" style={reducedMotion ? undefined : { transform: 'scaleY(0)' }}/></div>
          <ol className="relative grid gap-4">
            {steps.map((step, index) => {
              const Icon = approachIcons[index];
              const isActive = index === active;
              const done = index < active;
              return <li key={step} ref={(node) => { if (node) stepRefs.current[index] = node; }} onMouseEnter={() => setActive(index)} className="relative flex items-center gap-4 sm:gap-6">
                <span aria-hidden="true" className={`relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl border transition-all duration-500 sm:size-16 ${isActive ? 'scale-110 border-[#B6F23D] bg-[#16A34A] text-[#0B0F0D] shadow-[0_0_36px_rgba(34,197,94,.5)]' : done ? 'border-[#16A34A]/60 bg-[#0F2A1A] text-[#4ADE80]' : 'border-white/10 bg-[#111815] text-white/40'}`}><Icon className="size-6 sm:size-7" strokeWidth={1.8}/></span>
                <div className={`relative flex min-h-[92px] flex-1 items-center gap-4 overflow-hidden rounded-[22px] border px-5 py-4 transition-all duration-500 sm:px-7 ${isActive ? 'border-[#22C55E]/50 bg-gradient-to-r from-[#16A34A]/25 via-[#111815] to-[#111815] shadow-[0_20px_50px_rgba(0,0,0,.35)] lg:translate-x-2' : 'border-white/[.07] bg-[#111815]/70'}`}>
                  <span aria-hidden="true" className={`font-display text-[clamp(2rem,1.5rem_+_1.6vw,3rem)] font-black leading-none tracking-[-.04em] transition-colors duration-500 ${isActive ? 'text-[#B6F23D]' : 'text-white/10'}`}>{String(index + 1).padStart(2, '0')}</span>
                  <h3 className={`text-[clamp(1.05rem,.95rem_+_.5vw,1.4rem)] font-bold leading-snug transition-colors duration-500 ${isActive ? 'text-white' : 'text-white/60'}`}>{step}</h3>
                  <span aria-hidden="true" className={`ml-auto hidden size-2.5 shrink-0 rounded-full transition-all duration-500 sm:block ${isActive ? 'bg-[#B6F23D] shadow-[0_0_14px_rgba(182,242,61,.9)]' : done ? 'bg-[#16A34A]' : 'bg-white/15'}`}/>
                </div>
              </li>;
            })}
          </ol>
        </div>
      </div>
    </div>
  </section>;
}

const workIcons = [ChartSpline, Compass, Crosshair, WalletCards, PenLine, Megaphone, PanelsTopLeft, FileChartColumnIncreasing, Settings2];
function CampaignLoop({ content }: { content: PerformanceMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const [activeCard, setActiveCard] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;
    let visible = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => { if (visible && hovered === null && !document.hidden && !timer) timer = setInterval(() => setActiveCard((index) => (index + 1) % 9), 1100); };
    const stop = () => { if (timer) clearInterval(timer); timer = undefined; };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); }, { threshold: .1 });
    observer.observe(section);
    const visibility = () => document.hidden ? stop() : start();
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); stop(); };
  }, [reducedMotion, hovered]);
  useGSAP(() => {
    registerGsapPlugins();
    if (reducedMotion) return;
    gsap.fromTo(cardRefs.current.filter(Boolean), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', once: true } });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <section ref={sectionRef} aria-labelledby="performance-work-title" className="section-y relative overflow-hidden bg-[#F6FAF7] text-[#0B0F0D]">
    <div className="site-container"><SectionHeading id="performance-work-title" eyebrow={content.whatWeDo.eyebrow} title={content.whatWeDo.title} text={content.whatWeDo.text} />
      <ul className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{content.whatWeDo.items.map((item, index) => { const Icon = workIcons[index]; return <li key={item.title} data-n={`0${index + 1}`} ref={(node) => { if (node) cardRefs.current[index] = node; }} onMouseEnter={() => { setHovered(index); setActiveCard(index); }} onMouseLeave={() => setHovered(null)} className={`group relative flex min-h-[205px] flex-col items-center rounded-[24px] border bg-white p-5 text-center shadow-[0_14px_36px_rgba(11,15,13,.055)] transition duration-300 before:absolute before:right-5 before:top-5 before:font-mono before:text-xs before:tracking-[.15em] before:text-[#0B0F0D]/35 before:content-[attr(data-n)] ${hovered === index || hovered === null && activeCard === index ? 'border-[#16A34A]/50 shadow-[0_18px_45px_rgba(11,15,13,.11)]' : 'border-[#0B0F0D]/[.08]'} motion-safe:hover:-translate-y-1.5 sm:p-[26px]`}>
          <div className="flex size-11 items-center justify-center rounded-[14px] bg-[#16A34A] text-[#0B0F0D] transition-transform duration-300 group-hover:scale-105"><Icon aria-hidden="true" className="size-5"/></div><h3 className="mt-5 px-6 text-[18px] font-bold leading-snug sm:text-xl">{item.title}</h3><p className="mt-2 text-[15px] leading-[1.65] text-[#5B6B63] sm:text-base">{item.text}</p><span aria-hidden="true" className={`absolute bottom-0 left-6 h-[2px] rounded-full bg-[#16A34A] transition-all duration-500 ${hovered === index || hovered === null && activeCard === index ? 'right-6 opacity-100' : 'right-[80%] opacity-40'}`}/>
        </li>; })}</ul>
      <div aria-hidden="true" className="mt-4 hidden items-center justify-center gap-3 lg:flex"><span className="h-px w-24 bg-[#16A34A]/25"/><span className="size-2 rounded-full bg-[#22C55E] shadow-[0_0_18px_rgba(34,197,94,.8)]"/><span className="h-px w-24 bg-[#16A34A]/25"/></div>
    </div>
  </section>;
}

function PerformancePlatforms({
  content,
  onChangeView,
}: {
  content: PerformanceMarketingContent;
  onChangeView: (view: PlatformsView) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40 });
  const [hovered, setHovered] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    if (reducedMotion) return;
    gsap.fromTo(cardRefs.current.filter(Boolean), { y: 20, clipPath: 'inset(12% 0 0 0)', opacity: 0 }, { y: 0, clipPath: 'inset(0% 0 0 0)', opacity: 1, duration: .62, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', once: true } });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });
  const moveSpotlight = (event: PointerEvent<HTMLUListElement>) => {
    if (reducedMotion || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setSpotlight({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
  };
  return <section ref={sectionRef} aria-labelledby="performance-platforms-title" className="section-y relative overflow-hidden bg-[#0B0F0D] text-white">
    <div className="site-container"><div className="mb-6 flex justify-end"><PlatformsViewToggle value="v1" onChange={onChangeView}/></div><SectionHeading dark id="performance-platforms-title" eyebrow={content.platforms.eyebrow} title={<>Your Audience Is Everywhere. <Accent>So Are We.</Accent></>} text={content.platforms.text} />
      <ul onPointerMove={moveSpotlight} className="relative mt-10 grid grid-cols-2 gap-3 rounded-[28px] sm:gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5" style={{ '--spot-x': `${spotlight.x}%`, '--spot-y': `${spotlight.y}%`, background: 'radial-gradient(320px circle at var(--spot-x) var(--spot-y), rgba(34,197,94,.14), transparent 72%)' } as CSSProperties}>
        {content.platforms.items.map((item, index) => <li key={item} data-n={`0${index + 1}`} ref={(node) => { if (node) cardRefs.current[index] = node; }} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)} className={`group/platform relative z-10 flex aspect-[4/5] min-w-0 flex-col overflow-hidden rounded-[22px] border bg-[#111815] transition duration-300 before:absolute before:right-4 before:top-4 before:z-20 before:font-mono before:text-[11px] before:tracking-[.16em] before:text-white/50 before:content-[attr(data-n)] ${hovered !== null && hovered !== index ? 'opacity-75' : 'opacity-100'} ${hovered === index ? 'border-[#22C55E]/65 shadow-[0_24px_55px_rgba(0,0,0,.3)]' : 'border-white/[.08]'} motion-safe:hover:-translate-y-2 lg:aspect-[4/3]`}>
          <div className="relative h-[62%] overflow-hidden bg-gradient-to-br from-[#12331F] via-[#14532D] to-[#0B0F0D]"><PlatformVisual index={index}/><span aria-hidden="true" className="pointer-events-none absolute -left-1/2 top-0 z-10 h-full w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-all duration-700 group-hover/platform:left-[150%] group-hover/platform:opacity-100"/></div>
          <div className="relative flex flex-1 items-center px-4 py-3 pr-8 sm:px-5"><p className="text-[14px] font-semibold leading-snug text-white sm:text-base lg:text-[17px]">{item}</p></div>
        </li>)}
      </ul>
    </div>
  </section>;
}

export function PerformanceMarketingPage({
  content,
  onSelectIndustry,
  initialPlatformsView = 'v1',
}: {
  content: PerformanceMarketingContent;
  onSelectIndustry: (name: string) => void;
  initialPlatformsView?: PlatformsView;
}) {
  const [platformsView, setPlatformsView] = useState<PlatformsView>(initialPlatformsView);

  useEffect(() => {
    setPlatformsView(initialPlatformsView);
  }, [initialPlatformsView]);

  useEffect(() => {
    const syncView = () =>
      setPlatformsView(new URLSearchParams(window.location.search).get('platforms') === 'v2' ? 'v2' : 'v1');
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);

  const changePlatformsView = (view: PlatformsView) => {
    setPlatformsView(view);
    const url = new URL(window.location.href);
    if (view === 'v2') url.searchParams.set('platforms', 'v2');
    else url.searchParams.delete('platforms');
    window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [platformsView]);

  const sectionRegistry = {
    hero: () => <PerformanceHero key="hero" content={content}/> ,
    why: () => <PerformanceWhy key="why" content={content}/> ,
    approach: () => <PerformanceApproach key="approach" content={content}/> ,
    whatWeDo: () => <CampaignLoop key="whatWeDo" content={content}/> ,
    platforms: () =>
      platformsView === 'v2' ? (
        <PerformancePlatformsV2 key="platforms-v2" content={content} onChangeView={changePlatformsView} />
      ) : (
        <PerformancePlatforms key="platforms-v1" content={content} onChangeView={changePlatformsView} />
      ),
    whyLeadsGrow: () => <AboutStory key="whyLeadsGrow" compact /> ,
    industries: () => <Industries key="industries" onSelectIndustry={onSelectIndustry}/> ,
  };
  return <>{content.sections.map((section) => sectionRegistry[section]())}</>;
}
