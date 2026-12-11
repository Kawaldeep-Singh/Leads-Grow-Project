'use client';

import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { Bell, Bot, Check, Clock3, Cog, Mail, MessageCircle, Zap, CalendarClock, ListChecks, Smile, Users, Filter, Globe, ShieldCheck, FileCheck2, Heart, Smartphone, Workflow as Workflow2 } from 'lucide-react';
import { gsap, registerGsapPlugins } from '@/lib/gsap-register';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AboutStory } from '@/components/sections/about/AboutStory';
import { Industries } from '@/components/sections/Industries';
import { Stats } from '@/components/sections/Stats';
import type { MarketingAutomationContent } from '@/data/servicePages/marketing-automation';
import { ServicePageHero } from './ServicePageHero';
import { Accent, SectionHeading } from './SectionHeading';
import { AmbientZone } from './ambient/AmbientZone';

const icons = [MessageCircle, Mail, Bot, Globe, Bell, FileCheck2, ShieldCheck];
const recipes = [[Clock3,Cog,MessageCircle],[CalendarClock,Bell,MessageCircle],[ListChecks,Cog,Check],[Smile,MessageCircle,Heart],[Users,MessageCircle,Check],[Filter,Mail,Check]];

function Bubble({ right = false }: { right?: boolean }) { return <div data-chat-bubble className={`w-3/4 rounded-2xl p-3 shadow-sm ${right ? 'ml-auto bg-[#D9F5E1]' : 'bg-white'}`}><div className="h-2 w-4/5 rounded-full bg-[#7A9D84]/30"/><div className="mt-2 h-2 w-1/2 rounded-full bg-[#7A9D84]/20"/>{right && <Check className="ml-auto mt-1 size-3 text-[#16A34A]"/>}</div>; }
function Workflow() { return <div data-workflow aria-hidden="true" className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[32px] border border-white/10 bg-[#111815] p-5 shadow-2xl"><div className="absolute size-64 rounded-full bg-[#16A34A]/15 blur-[90px]"/><div className="relative flex w-full items-center justify-between gap-2"><div data-workflow-node className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[#22C55E]/40 bg-[#183526] text-[#22C55E] sm:size-20"><Zap/></div><div className="h-px flex-1 bg-[#22C55E]/60"/><div data-workflow-node className="grid size-12 shrink-0 rotate-45 place-items-center rounded-xl border border-[#22C55E]/40 bg-[#1C3524] sm:size-16"><Cog className="-rotate-45 text-[#22C55E]"/></div><div className="h-px flex-1 bg-[#22C55E]/60"/><div className="grid gap-3">{[MessageCircle,Mail,Bot,Bell].map((Icon,i)=><div data-workflow-node key={i} className="flex w-24 items-center gap-2 rounded-2xl border border-white/10 bg-[#1A2920] p-3 text-[#22C55E] sm:w-36"><Icon className="size-5 shrink-0"/><span className="h-2 w-full rounded-full bg-white/20"/></div>)}</div></div></div>; }
function Scene({ index }: {index:number}) { const Icon=icons[index]; const ref=useRef<HTMLDivElement>(null); const reduced=useReducedMotion(); useGSAP(()=>{if(reduced)return; const elements=ref.current?.querySelectorAll('[data-chat-bubble]'); if(elements?.length) gsap.fromTo(elements,{y:12,opacity:0,scale:.96},{y:0,opacity:1,scale:1,duration:.5,stagger:.16,ease:'power2.out'});},{scope:ref,dependencies:[index,reduced],revertOnUpdate:true}); return <div ref={ref} aria-hidden="true" className="flex h-full min-h-[200px] flex-col items-center justify-center gap-4 rounded-2xl bg-[#F6FAF7] p-6"><div className="grid size-16 place-items-center rounded-2xl bg-[#16A34A]/10 text-[#16A34A]"><Icon className="size-8"/></div><div className="w-full max-w-[280px] space-y-3"><Bubble/><Bubble right/><div className="flex justify-center gap-2"><span className="size-2 rounded-full bg-[#16A34A]"/><span className="size-2 rounded-full bg-[#16A34A]/50"/><span className="size-2 rounded-full bg-[#16A34A]/25"/></div></div></div>; }
const whatChannels = [
  { label: 'WhatsApp', Icon: MessageCircle },
  { label: 'SMS', Icon: Smartphone },
  { label: 'Email', Icon: Mail },
  { label: 'Chatbots', Icon: Bot },
  { label: 'Reminders', Icon: CalendarClock },
  { label: 'Notifications', Icon: Bell },
];
const whatPoints = [
  { title: 'Save Time', text: 'Routine messages and follow-ups run on their own.', Icon: Clock3 },
  { title: 'Stay Connected', text: 'Reach customers at the right moment, every time.', Icon: Users },
  { title: 'Manage Efficiently', text: 'All communication handled through one smart workflow.', Icon: Workflow2 },
];
function AutomationWhat({ content }: { content: MarketingAutomationContent }) {
  return (
    <section aria-labelledby="automation-what" className="section-y relative isolate overflow-hidden bg-[#F6FAF7]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/4 -z-10 size-[520px] rounded-full bg-[#22C55E]/[0.10] blur-[130px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-0 -z-10 size-[420px] rounded-full bg-[#B6F23D]/[0.10] blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35] [background-image:radial-gradient(rgba(22,163,74,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="site-container">
        <SectionHeading id="automation-what" title={content.what.title} wrapperProps={{ 'data-automation-reveal': true }} />
        <div className="mt-10 grid items-center gap-12 lg:mt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div data-automation-reveal>
            <p className="max-w-[34em] border-l-[3px] border-[#16A34A] pl-5 text-lg leading-[1.75] text-[#3F4F47]">{content.what.text}</p>
            <ul aria-label="Channels we automate" className="mt-7 flex flex-wrap gap-2.5">
              {whatChannels.map(({ label, Icon }) => (
                <li key={label} className="inline-flex items-center gap-2 rounded-full border border-[#16A34A]/20 bg-white px-3.5 py-2 text-sm font-semibold text-[#0B0F0D] shadow-[0_2px_10px_rgba(11,15,13,0.04)] transition hover:-translate-y-0.5 hover:border-[#16A34A]/50">
                  <Icon aria-hidden="true" className="size-4 text-[#16A34A]" />{label}
                </li>
              ))}
            </ul>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {whatPoints.map(({ title, text, Icon }) => (
                <li key={title} className="group rounded-2xl border border-[#0B0F0D]/[0.06] bg-white p-4 shadow-[0_10px_30px_-18px_rgba(11,15,13,0.25)] transition duration-300 hover:-translate-y-1 hover:border-[#16A34A]/40">
                  <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-[#16A34A]/10 text-[#16A34A] transition group-hover:bg-[#16A34A] group-hover:text-white"><Icon className="size-5" /></span>
                  <p className="mt-3 font-bold text-[#0B0F0D]">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#5B6B63]">{text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-automation-reveal className="relative mx-auto w-full max-w-[380px]">
            <div aria-hidden="true" className="absolute inset-6 -z-10 rounded-full bg-[#22C55E]/25 blur-[60px]" />
            <div data-chat-phone aria-hidden="true" className="relative mx-auto w-[280px] rounded-[40px] border-[8px] border-[#1B2A21] bg-white shadow-[0_40px_80px_-30px_rgba(11,15,13,0.45)]">
              <div className="flex items-center gap-3 rounded-t-[32px] bg-[#0F2A1A] px-4 pb-3 pt-6 text-white">
                <span className="grid size-9 place-items-center rounded-full bg-[#22C55E] text-[#0B0F0D]"><Bot className="size-5" /></span>
                <div className="leading-tight"><p className="text-sm font-bold">Your Business</p><p className="text-[11px] text-[#B6F23D]">● Auto-reply on</p></div>
              </div>
              <div className="space-y-3 bg-[#F1F6F2] px-3.5 py-4 text-[12.5px] leading-snug text-[#142019]">
                <p data-chat-bubble className="w-[78%] rounded-2xl rounded-tl-sm bg-white p-2.5 shadow-sm">Hi! Is my order shipped?</p>
                <p data-chat-bubble className="ml-auto w-[82%] rounded-2xl rounded-tr-sm bg-[#D9F5E1] p-2.5 shadow-sm">Yes! 🚚 It’s on the way and arrives tomorrow.<Check className="ml-auto mt-1 size-3 text-[#16A34A]" /></p>
                <p data-chat-bubble className="ml-auto w-[82%] rounded-2xl rounded-tr-sm bg-[#D9F5E1] p-2.5 shadow-sm">⏰ Reminder: your appointment is at 11 AM.<Check className="ml-auto mt-1 size-3 text-[#16A34A]" /></p>
                <div data-chat-bubble className="flex w-fit gap-1 rounded-2xl bg-white px-3 py-2.5 shadow-sm"><span className="size-1.5 animate-bounce rounded-full bg-[#16A34A]" /><span className="size-1.5 animate-bounce rounded-full bg-[#16A34A] [animation-delay:150ms]" /><span className="size-1.5 animate-bounce rounded-full bg-[#16A34A] [animation-delay:300ms]" /></div>
              </div>
              <div className="rounded-b-[32px] bg-white px-4 py-4"><div className="h-9 rounded-full bg-[#F1F6F2]" /></div>
            </div>
            <div aria-hidden="true" className="absolute -left-4 top-16 flex items-center gap-2 rounded-2xl border border-[#16A34A]/15 bg-white px-3 py-2 text-xs font-semibold text-[#0B0F0D] shadow-lg motion-safe:animate-[float_5s_ease-in-out_infinite] sm:-left-10">
              <span className="grid size-7 place-items-center rounded-lg bg-[#16A34A]/10 text-[#16A34A]"><Mail className="size-4" /></span>Email sent
            </div>
            <div aria-hidden="true" className="absolute -right-2 top-1/2 flex items-center gap-2 rounded-2xl border border-[#16A34A]/15 bg-white px-3 py-2 text-xs font-semibold text-[#0B0F0D] shadow-lg motion-safe:animate-[float_6s_ease-in-out_1s_infinite] sm:-right-8">
              <span className="grid size-7 place-items-center rounded-lg bg-[#16A34A]/10 text-[#16A34A]"><Zap className="size-4" /></span>Workflow live
            </div>
            <div aria-hidden="true" className="absolute -left-2 bottom-14 flex items-center gap-2 rounded-2xl bg-[#0B0F0D] px-3 py-2 text-xs font-semibold text-white shadow-lg motion-safe:animate-[float_5.5s_ease-in-out_.5s_infinite] sm:-left-8">
              <span className="grid size-7 place-items-center rounded-lg bg-[#22C55E] text-[#0B0F0D]"><Smartphone className="size-4" /></span>SMS delivered
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export function MarketingAutomationPage({content,onSelectIndustry}:{content:MarketingAutomationContent;onSelectIndustry:(name:string)=>void}) {
 const root=useRef<HTMLDivElement>(null); const [active,setActive]=useState(0); const [paused,setPaused]=useState(false); const reduced=useReducedMotion(); const inbox=useRef<HTMLDivElement>(null);
 useGSAP(()=>{registerGsapPlugins(); if(reduced)return; gsap.utils.toArray<HTMLElement>('[data-automation-reveal]',root.current).forEach(el=>gsap.fromTo(el,{y:28,opacity:0},{y:0,opacity:1,duration:.75,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 85%',once:true}}));},{scope:root,dependencies:[reduced],revertOnUpdate:true});
 useGSAP(()=>{
  registerGsapPlugins(); if(reduced || !root.current) return;
  const workflow=root.current.querySelector<HTMLElement>('[data-workflow]');
  if(workflow) { const nodes=workflow.querySelectorAll('[data-workflow-node]'); gsap.fromTo(nodes,{opacity:0,scale:.85,y:12},{opacity:1,scale:1,y:0,duration:.55,stagger:.13,ease:'back.out(1.6)',scrollTrigger:{trigger:workflow,start:'top 85%',once:true}}); }
  const phone=root.current.querySelector<HTMLElement>('[data-chat-phone]');
  if(phone) { const bubbles=phone.querySelectorAll('[data-chat-bubble]'); gsap.fromTo(bubbles,{opacity:0,y:15},{opacity:1,y:0,duration:.5,stagger:.15,ease:'power2.out',scrollTrigger:{trigger:phone,start:'top 85%',once:true}}); }
  gsap.utils.toArray<HTMLElement>('[data-recipe]',root.current).forEach(card=>{const nodes=card.querySelectorAll('[data-recipe-node]'); gsap.fromTo(nodes,{opacity:0,scale:.8},{opacity:1,scale:1,duration:.4,stagger:.12,ease:'back.out(1.6)',scrollTrigger:{trigger:card,start:'top 85%',once:true}})});
  if(inbox.current) gsap.fromTo(inbox.current,{y:28,opacity:0},{y:0,opacity:1,duration:.8,ease:'expo.out',scrollTrigger:{trigger:inbox.current,start:'top 85%',once:true}});
 },{scope:root,dependencies:[reduced],revertOnUpdate:true});
 useEffect(()=>{if(reduced||paused||!inbox.current)return; let visible=false; const obs=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{threshold:.2}); obs.observe(inbox.current); const id=setInterval(()=>{if(visible&&!document.hidden)setActive(i=>(i+1)%7)},5000); return ()=>{clearInterval(id);obs.disconnect()}},[paused,reduced]);
 const registry={hero:()=> <ServicePageHero key="hero" id="automation-title" service={content.hero.eyebrow} lines={content.hero.lines} text={content.hero.text} visual={<Workflow/>}/>,
 what:()=> <AutomationWhat key="what" content={content} />,
 benefits:()=> <AmbientZone key="benefits"><section aria-labelledby="automation-title" className="section-y bg-gradient-to-br from-[#0B0F0D] to-[#0F2A1A] text-white"><div className="site-container grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{content.benefits.points.map((point,i)=> <div data-automation-reveal data-recipe key={point} className="amb-beam group rounded-3xl border border-white/10 bg-[#111815] p-7 transition duration-300 hover:-translate-y-1.5 hover:border-[#22C55E]/40"><div aria-hidden="true" className="mb-10 flex items-center gap-3">{recipes[i].map((Icon,j)=><div key={j} className="flex flex-1 items-center gap-2"><span data-recipe-node className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#22C55E]/10 text-[#22C55E] transition-transform group-hover:scale-110"><Icon className="size-5"/></span>{j<2&&<span className="h-px w-full bg-[#22C55E]/40"/>}</div>)}</div><p className="text-xl font-bold">{point}</p><span aria-hidden="true" className="mt-5 block h-5 w-10 rounded-full bg-[#16A34A] p-1"><span className="ml-auto block size-3 rounded-full bg-white"/></span></div>)}</div></section></AmbientZone>,
 offer:()=> <section key="offer" aria-labelledby="automation-offer" className="section-y bg-[#F6FAF7]"><div className="site-container"><SectionHeading id="automation-offer" title={<>What We <Accent>Offer</Accent></>} text={content.offer.text} wrapperProps={{ 'data-automation-reveal': true }} /><div ref={inbox} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={(e)=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}} className="mt-10 overflow-hidden rounded-[32px] border border-black/10 bg-white shadow-[0_40px_80px_-40px_rgba(11,15,13,.35)]"><div aria-hidden="true" className="flex gap-2 border-b border-black/5 p-5"><span className="size-2.5 rounded-full bg-[#16A34A]"/><span className="size-2.5 rounded-full bg-[#16A34A]/40"/><span className="size-2.5 rounded-full bg-[#16A34A]/20"/></div><div className="md:grid md:grid-cols-[42%_58%]"><ul className="min-w-0 md:border-r md:border-black/10">{content.offer.items.map((item,i)=>{const Icon=icons[i];return <li key={item}><button type="button" aria-pressed={active===i} onClick={()=>setActive(i)} onFocus={()=>setActive(i)} onKeyDown={(e)=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=(i+(e.key==='ArrowDown'?1:6))%7;setActive(n);(e.currentTarget.closest('ul')?.querySelectorAll('button')[n] as HTMLButtonElement)?.focus()}}} className={`flex min-h-[76px] w-full items-center gap-3 border-l-[3px] px-4 py-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-[#16A34A] ${active===i?'border-[#16A34A] bg-[#22C55E]/10':'border-transparent hover:bg-[#F6FAF7]'}`}><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#16A34A]/10 text-[#16A34A]"><Icon className="size-5"/></span><span>{item}</span></button>{active===i&&<div className="p-4 md:hidden"><Scene index={i}/></div>}</li>})}</ul><div aria-hidden="true" className="hidden min-h-[540px] p-6 md:block"><Scene key={active} index={active}/></div></div></div></div></section>,
 whyLeadsGrow:()=> <AboutStory key="whyLeadsGrow" compact />,industries:()=> <Industries key="industries" onSelectIndustry={onSelectIndustry}/>,counters:()=> <Stats key="counters" overlap={false} compact />};
 return <div ref={root}>{content.sections.map(section=>registry[section]())}</div>;
}

