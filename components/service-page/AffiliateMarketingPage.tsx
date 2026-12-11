'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, BadgeIndianRupee, BadgePercent, BookOpen, Handshake, HeartHandshake, IndianRupee, Link2, Megaphone, Network, ShoppingBag, UsersRound } from 'lucide-react';
import { AboutStory } from '@/components/sections/about/AboutStory';
import { Industries } from '@/components/sections/Industries';
import type { AffiliateMarketingContent } from '@/data/servicePages/affiliate-marketing';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins } from '@/lib/gsap-register';
import { ServicePageHero } from './ServicePageHero';
import { SectionHeading } from './SectionHeading';
import { AffiliateServicesV2 } from './AffiliateServicesV2';

const lime = '#B6F23D';

function useAffiliateReveal(sectionRef: RefObject<HTMLElement | null>, selector: string, stagger = 0) {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const targets = Array.from(section.querySelectorAll<HTMLElement>(selector));
    if (reducedMotion) {
      targets.forEach((target) => { target.style.opacity = '1'; target.style.transform = 'none'; });
      return;
    }

    targets.forEach((target) => { target.style.opacity = '0'; target.style.transform = 'translate3d(0, 26px, 0)'; });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target as HTMLElement;
        const animation = target.animate(
          [{ opacity: 0, transform: 'translate3d(0, 26px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
          { duration: 720, delay: stagger * targets.indexOf(target), easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' },
        );
        animation.onfinish = () => { target.style.opacity = '1'; target.style.transform = 'none'; animation.cancel(); };
        observer.unobserve(target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [reducedMotion, sectionRef, selector, stagger]);
}

function AffiliateHero({ content }: { content: AffiliateMarketingContent }) {
  const visualRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    registerGsapPlugins();
    if (reducedMotion || !visualRef.current) return;
    const nodes = visualRef.current.querySelectorAll('[data-partner-node]');
    if (nodes.length) gsap.fromTo(nodes, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .55, stagger: .08, delay: .65, ease: 'back.out(1.7)' });
    const orbitRings = visualRef.current.querySelectorAll<HTMLElement>('[data-orbit-ring]');
    orbitRings.forEach((ring, index) => gsap.to(ring, { rotation: index === 0 ? 360 : -360, duration: index === 0 ? 42 : 29, repeat: -1, ease: 'none', transformOrigin: '50% 50%' }));
    const paths = visualRef.current.querySelectorAll('[data-network-line]');
    paths.forEach((path) => {
      const line = path as SVGPathElement;
      const length = line.getTotalLength();
      gsap.fromTo(line, { strokeDasharray: `5 ${length}`, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.1, delay: .3, ease: 'power2.out', onComplete: () => gsap.to(line, { strokeDashoffset: -length, duration: 5, repeat: -1, ease: 'none' }) });
    });
    if (nodes.length) gsap.to(nodes, { y: -5, duration: 1.8, stagger: { each: .17, from: 'random' }, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.2 });
  }, { scope: visualRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <ServicePageHero
    id="affiliate-hero-title"
    service={content.hero.eyebrow}
    lines={content.hero.lines}
    text={content.hero.text}
    visual={
      <div ref={visualRef} className="relative mx-auto grid aspect-square h-full max-h-full w-auto max-w-full place-items-center">
        <div data-orbit-ring aria-hidden="true" className="absolute inset-[7%] rounded-full border border-[#22C55E]/20 [border-top-color:rgba(74,222,128,.8)]" /><div data-orbit-ring aria-hidden="true" className="absolute inset-[19%] rounded-full border border-dashed border-white/10 [border-left-color:rgba(182,242,61,.65)]" />
        <svg aria-hidden="true" viewBox="0 0 500 500" className="absolute inset-0 h-full w-full overflow-visible"><path data-network-line d="M250 250 250 72M250 250 407 145M250 250 412 344M250 250 250 430M250 250 88 345M250 250 90 145" fill="none" stroke="#22C55E" strokeOpacity=".55" strokeWidth="1.5" />{[['250','72'],['407','145'],['412','344'],['250','430'],['88','345'],['90','145']].map(([cx,cy]) => <circle key={cx+cy} cx={cx} cy={cy} r="4" fill={lime} />)}</svg>
        <div className="relative z-10 grid size-[122px] place-items-center rounded-[34px] border border-[#22C55E]/50 bg-[#11251A] shadow-[0_0_70px_rgba(34,197,94,.2)] sm:size-[144px]"><div className="grid size-[78px] place-items-center rounded-[25px] bg-[#16A34A] text-[#0B0F0D] sm:size-[88px]"><Handshake aria-hidden="true" className="size-10 sm:size-12" strokeWidth={1.7} /></div><span aria-hidden="true" className="absolute -bottom-2 -right-2 grid size-9 place-items-center rounded-full border-4 border-[#0B0F0D] bg-[#B6F23D] text-[#0B0F0D]"><Link2 className="size-4" /></span></div>
        {[
          { icon: UsersRound, label: 'Creators', pos: 'left-1/2 top-[4%] -translate-x-1/2' }, { icon: BookOpen, label: 'Publishers', pos: 'right-[2%] top-[22%]' }, { icon: ShoppingBag, label: 'Stores', pos: 'right-[2%] bottom-[20%]' }, { icon: BadgeIndianRupee, label: 'Partners', pos: 'left-1/2 bottom-[1%] -translate-x-1/2' }, { icon: Megaphone, label: 'Influencers', pos: 'left-[2%] bottom-[20%]' }, { icon: Network, label: 'Networks', pos: 'left-[2%] top-[22%]' },
        ].map(({ icon: Icon, label, pos }) => <div key={label} data-partner-node className={`absolute ${pos} grid size-[58px] place-items-center rounded-2xl border border-white/10 bg-[#111815] text-[#4ADE80] shadow-[0_15px_40px_rgba(0,0,0,.32)] sm:size-[68px]`}><Icon aria-label={label} className="size-6 sm:size-7" strokeWidth={1.7} /></div>)}
      </div>
    }
  />;
}

function AffiliateOverview({ content }: { content: AffiliateMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useAffiliateReveal(sectionRef, '[data-overview-reveal]', 130);
  useGSAP(() => {
    registerGsapPlugins();
    if (reducedMotion || !visualRef.current) return;
    const ring = visualRef.current.querySelector<HTMLElement>('[data-overview-ring]');
    const diamond = visualRef.current.querySelector<HTMLElement>('[data-overview-diamond]');
    const core = visualRef.current.querySelector<HTMLElement>('[data-overview-core]');
    const satellites = visualRef.current.querySelectorAll<HTMLElement>('[data-overview-float]');
    if (ring) gsap.to(ring, { rotation: 360, duration: 36, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
    if (diamond) gsap.to(diamond, { rotation: 405, duration: 42, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
    if (core) gsap.to(core, { scale: 1.06, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    if (satellites.length) gsap.to(satellites, { y: -7, duration: 1.8, stagger: { each: .22, from: 'center' }, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });
  return <section ref={sectionRef} aria-labelledby="affiliate-what-title" className="section-y relative isolate overflow-hidden bg-[#F6FAF7] text-[#0B0F0D]">
    {/* Background: fading dot grid, two soft glows, dashed referral arcs and a ghost word */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgba(22,163,74,.18)_1.2px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_70%)]" />
    <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-10 -z-10 size-[480px] rounded-full bg-[#22C55E]/[.13] blur-[120px]" />
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 -z-10 size-[440px] rounded-full bg-[#B6F23D]/[.18] blur-[120px]" />
    <svg aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-60"><path d="M-40 520 C 260 380, 420 600, 700 420 S 1100 260, 1260 340" fill="none" stroke="#16A34A" strokeOpacity=".18" strokeWidth="1.5" strokeDasharray="6 10" /><path d="M-40 140 C 220 60, 480 220, 760 120 S 1080 40, 1260 110" fill="none" stroke="#16A34A" strokeOpacity=".14" strokeWidth="1.5" strokeDasharray="6 10" /></svg>
    <span aria-hidden="true" className="pointer-events-none absolute -bottom-4 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap font-display text-[clamp(5rem,17vw,15rem)] font-black leading-none tracking-[-.06em] text-[#0B0F0D]/[.035]">AFFILIATE</span>
    <div className="site-container"><SectionHeading id="affiliate-what-title" eyebrow="Affiliate Marketing" title={content.what.title} /><div className="mt-8 grid items-center gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-16">
    <div data-overview-reveal className="lg:col-span-7">
      <div className="relative overflow-hidden rounded-[26px] border border-[#0B0F0D]/[.07] bg-white/85 p-6 shadow-[0_24px_60px_-30px_rgba(11,15,13,.28)] backdrop-blur-sm sm:p-8">
        <span aria-hidden="true" className="absolute inset-y-6 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#16A34A] to-[#B6F23D]" />
        <p className="text-base leading-[1.8] text-[#45544C] sm:text-lg">{content.what.text}</p>
      </div>
      {/* How it works: who pays whom, in four steps */}
      <ol aria-label="How affiliate marketing works" className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {[{ label: 'Business', icon: ShoppingBag }, { label: 'Affiliate', icon: Megaphone }, { label: 'Customer', icon: UsersRound }, { label: 'Commission', icon: BadgeIndianRupee }].map(({ label, icon: Icon }, index) => (
          <li key={label} className={`relative flex items-center gap-2.5 rounded-2xl border px-3 py-3 text-sm font-bold ${index === 3 ? 'border-[#16A34A] bg-[#16A34A] text-white shadow-[0_12px_28px_-12px_rgba(22,163,74,.7)]' : 'border-[#0B0F0D]/[.08] bg-white text-[#0B0F0D]'}`}>
            <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-xl ${index === 3 ? 'bg-white/20' : 'bg-[#16A34A]/10 text-[#16A34A]'}`}><Icon className="size-4" /></span>
            <span className="min-w-0"><span aria-hidden="true" className={`block font-mono text-[10px] tracking-[.14em] ${index === 3 ? 'text-white/70' : 'text-[#16A34A]'}`}>0{index + 1}</span>{label}</span>
          </li>
        ))}
      </ol>
    </div>
    <div ref={visualRef} data-overview-reveal aria-hidden="true" className="relative mx-auto grid aspect-square w-full max-w-[360px] place-items-center lg:col-span-5"><div data-overview-ring className="absolute inset-[7%] rounded-[42%] border border-[#16A34A]/20 [border-top-color:rgba(22,163,74,.75)]" /><div data-overview-diamond className="absolute inset-[20%] rotate-45 rounded-[28px] border border-[#16A34A]/30 bg-[#16A34A]/[.06]" /><div data-overview-core className="relative grid size-24 place-items-center rounded-[28px] bg-[#0B0F0D] text-[#B6F23D] shadow-[0_18px_55px_rgba(11,15,13,.18)]"><Handshake className="size-11" strokeWidth={1.5} /></div><span data-overview-float className="absolute left-[8%] top-[24%] grid size-14 place-items-center rounded-2xl border border-[#0B0F0D]/10 bg-white text-[#16A34A] shadow-lg"><Link2 className="size-6" /></span><span data-overview-float className="absolute right-[7%] top-[23%] grid size-14 place-items-center rounded-2xl border border-[#0B0F0D]/10 bg-white text-[#16A34A] shadow-lg"><UsersRound className="size-6" /></span><span data-overview-float className="absolute bottom-[14%] left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-2xl border border-[#0B0F0D]/10 bg-white text-[#16A34A] shadow-lg"><BadgePercent className="size-6" /></span></div>
  </div></div></section>;
}

const benefitIcons = [UsersRound, Megaphone, Handshake, IndianRupee, BadgePercent, ArrowUpRight];
function AffiliateBenefits({ content }: { content: AffiliateMarketingContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  useAffiliateReveal(sectionRef, '[data-benefit]', 90);
  return <section ref={sectionRef} aria-labelledby="affiliate-benefits-title" className="section-y relative overflow-hidden bg-[#0B0F0D] text-white"><div aria-hidden="true" className="pointer-events-none absolute -left-36 top-12 size-[430px] rounded-full bg-[#16A34A]/10 blur-[130px]" /><div className="site-container relative"><SectionHeading dark id="affiliate-benefits-title" title={content.benefits.title} />
    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{content.benefits.points.map((point, index) => { const Icon = benefitIcons[index]; return <li key={point} data-benefit className="group relative flex min-h-[170px] flex-col items-center justify-center overflow-hidden rounded-[24px] text-center border border-white/[.09] bg-[#111815] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#22C55E]/50 hover:shadow-[0_18px_45px_rgba(0,0,0,.3)] sm:min-h-[190px] sm:p-6"><span aria-hidden="true" className="absolute right-4 top-2 font-display text-[78px] font-black leading-none text-white/[.035]">0{index+1}</span><div className="grid size-12 place-items-center rounded-2xl bg-[#16A34A] text-[#0B0F0D] transition-transform duration-300 group-hover:rotate-[-7deg] group-hover:scale-105"><Icon aria-hidden="true" className="size-6" strokeWidth={1.8} /></div><div className="mt-6 flex flex-col items-center gap-3"><h3 className="max-w-[18ch] text-lg font-bold leading-snug sm:text-xl">{point}</h3><span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#B6F23D] shadow-[0_0_16px_rgba(182,242,61,.6)]" /></div></li>; })}</ul>
  </div></section>;
}

const channelIcons = [HeartHandshake, BookOpen, BadgePercent, Megaphone, BadgeIndianRupee];
function AffiliateChannels({ content }: { content: AffiliateMarketingContent }) {
  const [active, setActive] = useState(0);
  const iconRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const Icon = channelIcons[active];
  useGSAP(() => {
    registerGsapPlugins();
    if (!iconRef.current || reducedMotion) return;
    gsap.fromTo(iconRef.current, { scale: .72, opacity: 0, rotate: -12 }, { scale: 1, opacity: 1, rotate: 0, duration: .48, ease: 'back.out(1.8)' });
  }, { dependencies: [active, reducedMotion], revertOnUpdate: true });
  return <section aria-labelledby="affiliate-channels-title" className="section-y relative overflow-hidden bg-[#0B0F0D] text-white"><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22C55E]/50 to-transparent" /><div className="site-container"><SectionHeading dark id="affiliate-channels-title" title={content.channels.title} text={content.channels.text} />
    <div className="mt-10 grid gap-5 lg:grid-cols-[.85fr_1.15fr]"><div role="tablist" aria-label={content.channels.title} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">{content.channels.items.map((item,index) => { const ChannelIcon = channelIcons[index]; const selected = index === active; return <button key={item} id={`affiliate-channel-tab-${index}`} type="button" role="tab" aria-selected={selected} aria-controls="affiliate-channel-panel" onClick={() => setActive(index)} onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); const next=(index+1)%content.channels.items.length; setActive(next); document.getElementById(`affiliate-channel-tab-${next}`)?.focus(); } if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); const next=(index-1+content.channels.items.length)%content.channels.items.length; setActive(next); document.getElementById(`affiliate-channel-tab-${next}`)?.focus(); } }} className={`group flex min-h-[66px] items-center gap-4 rounded-2xl border px-4 text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] sm:px-5 ${selected ? 'border-[#22C55E]/55 bg-[#16A34A]/15' : 'border-white/[.08] bg-[#111815] hover:border-white/20'}`}><span className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${selected ? 'bg-[#16A34A] text-[#0B0F0D]' : 'bg-white/[.06] text-[#4ADE80]'}`}><ChannelIcon aria-hidden="true" className="size-5" /></span><span className={`min-w-0 flex-1 text-[15px] font-semibold leading-snug sm:text-base ${selected ? 'text-white' : 'text-white/70 group-hover:text-white'}`}>{item}</span><span aria-hidden="true" className={`size-2 rounded-full ${selected ? 'bg-[#B6F23D] shadow-[0_0_12px_rgba(182,242,61,.65)]' : 'bg-white/15'}`} /></button>; })}</div>
      <div id="affiliate-channel-panel" role="tabpanel" aria-labelledby={`affiliate-channel-tab-${active}`} className="relative grid min-h-[300px] overflow-hidden rounded-[28px] border border-white/[.09] bg-[#111815] p-7 sm:min-h-[340px] sm:p-10"><div aria-hidden="true" className="absolute inset-0 opacity-[.13] [background-image:radial-gradient(rgba(74,222,128,.8)_1px,transparent_1px)] [background-size:22px_22px]" /><div aria-hidden="true" className="relative m-auto grid size-40 place-items-center rounded-full border border-dashed border-[#22C55E]/40 sm:size-52"><span className="absolute inset-[18%] rounded-full border border-white/10" /><span ref={iconRef} className="relative grid size-20 place-items-center rounded-[26px] bg-[#16A34A] text-[#0B0F0D] shadow-[0_0_55px_rgba(34,197,94,.2)] sm:size-24"><Icon aria-hidden="true" className="size-10 sm:size-12" strokeWidth={1.5} /></span><span className="absolute left-1/2 top-0 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border border-white/10 bg-[#0B0F0D]"><span className="size-2 rounded-full bg-[#B6F23D]" /></span><span className="absolute bottom-0 left-1/2 grid size-10 -translate-x-1/2 translate-y-1/2 place-items-center rounded-xl border border-white/10 bg-[#0B0F0D]"><span className="size-2 rounded-full bg-[#B6F23D]" /></span><span className="absolute left-0 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border border-white/10 bg-[#0B0F0D]"><span className="size-2 rounded-full bg-[#B6F23D]" /></span><span className="absolute right-0 top-1/2 grid size-10 translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border border-white/10 bg-[#0B0F0D]"><span className="size-2 rounded-full bg-[#B6F23D]" /></span></div><div aria-hidden="true" className="absolute bottom-5 left-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.2em] text-white/35 sm:bottom-7 sm:left-8"><span className="size-1.5 rounded-full bg-[#22C55E]" />{String(active+1).padStart(2,'0')} / {String(content.channels.items.length).padStart(2,'0')}</div></div>
    </div>
  </div></section>;
}

export function AffiliateMarketingPage({
  content,
  onSelectIndustry,
}: {
  content: AffiliateMarketingContent;
  onSelectIndustry: (name: string) => void;
}) {
  const sectionRegistry = {
    hero: () => <AffiliateHero key="hero" content={content} />,
    what: () => <AffiliateOverview key="what" content={content} />,
    benefits: () => <AffiliateBenefits key="benefits" content={content} />,
    services: () => <AffiliateServicesV2 key="services" content={content} />,
    channels: () => <AffiliateChannels key="channels" content={content} />,
    whyLeadsGrow: () => <AboutStory key="whyLeadsGrow" compact />,
    industries: () => <Industries key="industries" onSelectIndustry={onSelectIndustry} />,
  };
  return <>{content.sections.map((section) => sectionRegistry[section]())}</>;
}
