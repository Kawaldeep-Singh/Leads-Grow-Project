'use client';

import React, { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  Building2,
  Cpu,
  Globe,
  Lightbulb,
  Megaphone,
  Palette,
  Rocket,
  Store,
  Target,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { aboutContent } from '@/data/about';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins, ScrollTrigger } from '@/lib/gsap-register';

type Chip = { label: string; icon: LucideIcon };

interface Pillar {
  kicker: string;
  title: string;
  /** Phrases of the paragraph that get the green marker. Must appear in it word-for-word. */
  highlights: string[];
  visual: 'services' | 'formula' | 'journey';
}

const PILLARS: Pillar[] = [
  { kicker: 'One Roof', title: 'Every service, one team.', highlights: ['everything together under one roof'], visual: 'services' },
  { kicker: 'One Approach', title: 'Ideas, tech and strategy.', highlights: ['creativity, technology and marketing strategies', 'sustainable growth'], visual: 'formula' },
  { kicker: 'One Partner', title: 'From first step to big win.', highlights: ['turning marketing opportunities into business success'], visual: 'journey' },
];

const SERVICES: Chip[] = [
  { label: 'Digital Marketing', icon: Megaphone },
  { label: 'Branding', icon: Palette },
  { label: 'Website Development', icon: Globe },
  { label: 'Performance Marketing', icon: TrendingUp },
  { label: 'Offline Promotions', icon: Store },
];

const FORMULA: Chip[] = [
  { label: 'Creativity', icon: Lightbulb },
  { label: 'Technology', icon: Cpu },
  { label: 'Strategy', icon: Target },
];

const JOURNEY: Chip[] = [
  { label: 'Startup', icon: Rocket },
  { label: 'Established', icon: Building2 },
  { label: 'Business Success', icon: Trophy },
];

/** Splits the paragraph so the highlight phrases can be wrapped, keeping the text exact. */
function renderHighlighted(text: string, highlights: string[]) {
  const pattern = new RegExp(`(${highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return text.split(pattern).map((part, index) =>
    highlights.includes(part) ? (
      <mark
        key={index}
        data-story-mark
        className="rounded-[0.2em] bg-transparent bg-[linear-gradient(transparent_58%,rgba(34,197,94,.32)_58%)] bg-no-repeat px-[0.08em] text-[#0B0F0D] [background-size:100%_100%] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    ),
  );
}

function ChipPill({ chip, tone = 'light' }: { chip: Chip; tone?: 'light' | 'green' }) {
  const Icon = chip.icon;
  return (
    <span
      data-story-chip
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[12px] font-semibold sm:gap-2 sm:px-4 sm:py-2 sm:text-sm ${
        tone === 'green'
          ? 'border-[#16A34A] bg-[#16A34A] text-white shadow-[0_10px_24px_-10px_rgba(22,163,74,.7)]'
          : 'border-[#0B0F0D]/10 bg-white text-[#0B0F0D] shadow-[0_6px_18px_-10px_rgba(11,15,13,.25)]'
      }`}
    >
      <Icon aria-hidden="true" className={`size-3.5 shrink-0 sm:size-4 ${tone === 'green' ? 'text-white' : 'text-[#16A34A]'}`} strokeWidth={2.2} />
      {chip.label}
    </span>
  );
}

/** Compact square tile used for the formula and journey on phones, three to a row. */
function Tile({ chip, tone = 'light', badge }: { chip: Chip; tone?: 'light' | 'green'; badge?: string }) {
  const Icon = chip.icon;
  return (
    <span
      data-story-chip
      className={`relative flex flex-col items-center gap-1.5 rounded-2xl border px-1.5 py-3 text-center text-[12px] font-semibold leading-tight ${
        tone === 'green' ? 'border-[#16A34A] bg-[#16A34A] text-white' : 'border-[#0B0F0D]/10 bg-white text-[#0B0F0D] shadow-[0_6px_18px_-10px_rgba(11,15,13,.25)]'
      }`}
    >
      {badge && <span className="absolute -left-2.5 top-1/2 z-10 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-[#16A34A] text-[12px] font-bold leading-none text-white ring-2 ring-[#F6FAF7]">{badge}</span>}
      <span className={`grid size-8 place-items-center rounded-full ${tone === 'green' ? 'bg-white/20' : 'bg-[#16A34A]/10'}`}>
        <Icon aria-hidden="true" className={`size-4 ${tone === 'green' ? 'text-white' : 'text-[#16A34A]'}`} strokeWidth={2.2} />
      </span>
      {chip.label}
    </span>
  );
}

function PillarVisual({ kind }: { kind: Pillar['visual'] }) {
  if (kind === 'services') {
    return (
      <div aria-hidden="true" className="relative rounded-[20px] border border-dashed border-[#16A34A]/35 bg-[#16A34A]/[.04] p-3 pt-6 sm:p-4 sm:pt-7">
        <span className="absolute -top-3 left-4 rounded-full bg-[#0B0F0D] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-[#22C55E] sm:text-[11px]">
          Leads Grow
        </span>
        <div className="flex flex-wrap gap-2">
          {SERVICES.map((chip) => <ChipPill key={chip.label} chip={chip} />)}
        </div>
      </div>
    );
  }
  if (kind === 'formula') {
    return (
      <>
      <div aria-hidden="true" className="sm:hidden">
        <div className="grid grid-cols-3 gap-2.5">
          {FORMULA.map((chip, index) => <Tile key={chip.label} chip={chip} badge={index > 0 ? '+' : undefined} />)}
        </div>
        <div data-story-chip className="mt-2.5 flex items-center justify-center gap-2 rounded-2xl bg-[#16A34A] py-2.5 text-[13px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(22,163,74,.7)]">
          <span className="font-display text-base">=</span><TrendingUp className="size-4" strokeWidth={2.4} /> Growth
        </div>
      </div>
      <div aria-hidden="true" className="hidden flex-wrap items-center gap-2 sm:flex">
        {FORMULA.map((chip, index) => (
          <React.Fragment key={chip.label}>
            {index > 0 && <span data-story-chip className="font-display text-lg font-bold text-[#16A34A]">+</span>}
            <ChipPill chip={chip} />
          </React.Fragment>
        ))}
        <span data-story-chip className="font-display text-lg font-bold text-[#16A34A]">=</span>
        <ChipPill chip={{ label: 'Growth', icon: TrendingUp }} tone="green" />
      </div>
      </>
    );
  }
  return (
    <>
    <div aria-hidden="true" className="grid grid-cols-3 gap-2.5 sm:hidden">
      {JOURNEY.map((chip, index) => <Tile key={chip.label} chip={chip} tone={index === JOURNEY.length - 1 ? 'green' : 'light'} badge={index > 0 ? '›' : undefined} />)}
    </div>
    <div aria-hidden="true" className="hidden flex-wrap items-center gap-2 sm:flex">
      {JOURNEY.map((chip, index) => (
        <React.Fragment key={chip.label}>
          {index > 0 && (
            <span data-story-chip className="flex items-center text-[#16A34A]">
              <span className="h-px w-4 bg-[#16A34A]/50 sm:w-8" />
              <ArrowRight className="size-4" strokeWidth={2.4} />
            </span>
          )}
          <ChipPill chip={chip} tone={index === JOURNEY.length - 1 ? 'green' : 'light'} />
        </React.Fragment>
      ))}
    </div>
    </>
  );
}

export function AboutStoryV3() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  // The three supporting hero paragraphs, kept word-for-word.
  const paragraphs = aboutContent.hero.paragraphs.slice(1);

  useGSAP(() => {
    registerGsapPlugins();
    const section = sectionRef.current;
    if (!section) return;

    // Light up the matching 01/02/03 marker in the sticky heading while its row is on screen.
    // Measured live on every scroll, so it stays right even if the layout above shifts after load.
    const rows = gsap.utils.toArray<HTMLElement>('[data-story-row]', section);
    const pickActive = () => {
      const line = window.innerHeight * 0.6;
      let next = 0;
      rows.forEach((row, index) => { if (row.getBoundingClientRect().top < line) next = index; });
      setActiveIndex(next);
    };
    ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onUpdate: pickActive, onRefresh: pickActive });

    if (reducedMotion) return;

    const rail = section.querySelector<HTMLElement>('[data-story-rail]');
    if (rail) {
      gsap.fromTo(rail, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        transformOrigin: 'top center',
        scrollTrigger: { trigger: rail.parentElement, start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
      });
    }

    gsap.utils.toArray<HTMLElement>('[data-story-row]', section).forEach((row) => {
      const number = row.querySelector('[data-story-number]');
      const head = row.querySelectorAll('[data-story-head]');
      const copy = row.querySelector('[data-story-copy]');
      const marks = row.querySelectorAll('[data-story-mark]');
      const chips = row.querySelectorAll('[data-story-chip]');
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 78%', once: true } });
      if (number) tl.fromTo(number, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, 0);
      tl.fromTo(head, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'expo.out' }, 0.05);
      if (copy) tl.fromTo(copy, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, 0.15);
      if (marks.length) tl.fromTo(marks, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 0.7, stagger: 0.15, ease: 'power2.out' }, 0.55);
      if (chips.length) tl.fromTo(chips, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power2.out' }, 0.5);
    });
  }, { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true });

  return (
    <section
      ref={sectionRef}
      data-about-story
      aria-labelledby="about-story-pillars-title"
      className="relative isolate overflow-clip bg-[#F6FAF7] py-[clamp(64px,9vw,128px)] text-[#0B0F0D]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgba(22,163,74,.14)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top_right,black_10%,transparent_60%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[460px] rounded-full bg-[#22C55E]/[.08] blur-[120px]" />

      <div className="site-container">
        <div className="grid gap-x-12 lg:grid-cols-12">
          {/* Heading column, sticky on large screens */}
          <header className="mb-10 lg:col-span-4 lg:mb-0">
            <div className="lg:sticky lg:top-[calc(50vh-140px)]">
              <p className="flex items-center gap-3 font-mono text-[12px] font-semibold uppercase tracking-[.2em] text-[#16A34A]">
                <span aria-hidden="true" className="h-px w-6 bg-[#16A34A]" />
                What We Bring
              </p>
              <h2 id="about-story-pillars-title" className="mt-4 font-display text-[clamp(1.9rem,1.4rem+2.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-.03em]">
                One Partner. <span className="text-[#16A34A]">Every Way</span> to Grow.
              </h2>
              <div aria-hidden="true" className="mt-8 hidden gap-3 lg:flex">
                {PILLARS.map((pillar, index) => (
                  <span
                    key={pillar.kicker}
                    className={`grid size-11 place-items-center rounded-full border font-mono text-xs font-bold transition-all duration-300 ${
                      activeIndex === index
                        ? 'scale-110 border-[#16A34A] bg-[#16A34A] text-white shadow-[0_0_0_6px_rgba(22,163,74,.15)]'
                        : 'border-[#0B0F0D]/10 bg-white text-[#16A34A]'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                ))}
              </div>
              <p aria-hidden="true" className="mt-4 hidden font-mono text-xs font-semibold uppercase tracking-[.2em] text-[#0B0F0D]/45 lg:block">{PILLARS[activeIndex].kicker}</p>
            </div>
          </header>

          {/* Pillars */}
          <ol className="relative lg:col-span-8">
            <span aria-hidden="true" className="absolute bottom-6 left-[21px] top-6 w-px bg-[#0B0F0D]/10 sm:left-[23px]" />
            <span data-story-rail aria-hidden="true" className="absolute bottom-6 left-[21px] top-6 w-px origin-top bg-gradient-to-b from-[#16A34A] to-[#22C55E] sm:left-[23px]" />
            {PILLARS.map((pillar, index) => (
              <li key={pillar.kicker} data-story-row className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 pb-12 last:pb-0 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-x-6 sm:pb-16">
                <span
                  data-story-number
                  aria-hidden="true"
                  className={`relative z-10 grid size-11 place-items-center rounded-full font-mono text-sm font-bold sm:size-12 ${
                    index === 1 ? 'bg-[#16A34A] text-white shadow-[0_0_0_6px_rgba(22,163,74,.15)]' : 'bg-[#0B0F0D] text-[#22C55E] shadow-[0_0_0_6px_#F6FAF7]'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 pt-1">
                  <p data-story-head className="font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-[#16A34A] sm:text-xs">{pillar.kicker}</p>
                  <h3 data-story-head className="mt-1.5 font-display text-[clamp(1.25rem,1.05rem+.9vw,1.75rem)] font-bold leading-tight tracking-[-.02em]">{pillar.title}</h3>
                  <p data-story-copy className="mt-4 max-w-[38em] text-[17px] leading-[1.7] text-[#3F4D46] sm:text-[19px] lg:text-[20px]">
                    {renderHighlighted(paragraphs[index], pillar.highlights)}
                  </p>
                  <div className="mt-6">
                    <PillarVisual kind={pillar.visual} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
