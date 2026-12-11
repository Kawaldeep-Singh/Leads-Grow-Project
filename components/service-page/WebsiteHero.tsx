'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import type { WebsiteDevelopmentContent } from '@/data/servicePages';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, registerGsapPlugins } from '@/lib/gsap-register';
import { ServicePageHero } from './ServicePageHero';
import { BrowserFrame, CodePanel, LaptopFrame, PhoneFrame, ShieldBadge, UiSkeleton } from './mockups';

function WebsiteBuildScene({ reducedMotion }: { reducedMotion: boolean }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);
  const wireframeRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const shieldRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    registerGsapPlugins();
    const scene = sceneRef.current;
    const laptop = laptopRef.current;
    const wireframe = wireframeRef.current;
    const live = liveRef.current;
    const code = codeRef.current;
    const phone = phoneRef.current;
    const shield = shieldRef.current;
    if (!scene || !laptop || !wireframe || !live || !code || !phone || !shield) return;

    if (reducedMotion) {
      gsap.set([wireframe, code], { opacity: 0 });
      gsap.set([live, phone], { opacity: 1 });
      gsap.set(shield, { opacity: 1, scale: 1 });
      return;
    }

    const timeline = gsap.timeline({
      scrollTrigger: { trigger: scene, start: 'top 82%', once: true },
      onComplete: () => {
        if (!document.hidden && observerVisible) float.play();
      },
    });
    let observerVisible = false;
    const float = gsap.to(laptop, { y: -6, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true });
    timeline
      .set(phone, { opacity: 0, y: 18, scale: 0.96 })
      .set(shield, { opacity: 0, scale: 0.7, transformOrigin: '50% 50%' })
      .fromTo(code, { opacity: 0, x: 22 }, { opacity: 0.95, x: 0, duration: 0.45, ease: 'expo.out' })
      .fromTo(laptop, { opacity: 0, y: 24, rotateY: -5 }, { opacity: 1, y: 0, rotateY: 0, duration: 0.65, ease: 'expo.out' }, '<')
      .to(wireframe, { opacity: 1, duration: 0.15 }, 0.45)
      .to(wireframe, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, 1.15)
      .to(live, { opacity: 1, duration: 0.55, ease: 'power2.inOut' }, 1.15)
      .fromTo(phone, { opacity: 0, y: 18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'expo.out' }, 1.45)
      .fromTo(shield, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, 2.15);

    const observer = new IntersectionObserver(([entry]) => {
      observerVisible = entry.isIntersecting;
      if (!observerVisible || document.hidden) float.pause();
      else if (timeline.progress() === 1) float.play();
    }, { threshold: 0.05 });
    const visibility = () => {
      if (document.hidden || !observerVisible) float.pause();
      else if (timeline.progress() === 1) float.play();
    };
    observer.observe(scene);
    document.addEventListener('visibilitychange', visibility);

    const tilt = gsap.quickTo(scene, 'rotateY', { duration: 0.35, ease: 'power2.out' });
    const tiltX = gsap.quickTo(scene, 'rotateX', { duration: 0.35, ease: 'power2.out' });
    const move = (event: PointerEvent) => {
      if (!window.matchMedia('(pointer: fine)').matches) return;
      const rect = scene.getBoundingClientRect();
      tilt(((event.clientX - rect.left) / rect.width - 0.5) * 10);
      tiltX((0.5 - (event.clientY - rect.top) / rect.height) * 7);
    };
    const resetTilt = () => { tilt(0); tiltX(0); };
    scene.addEventListener('pointermove', move);
    scene.addEventListener('pointerleave', resetTilt);

    const out = gsap.to(scene, {
      scale: 1.08,
      opacity: 0.15,
      ease: 'none',
      scrollTrigger: { trigger: scene, start: 'bottom 70%', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
    return () => {
      float.kill();
      out.scrollTrigger?.kill();
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', resetTilt);
    };
  }, { scope: sceneRef, dependencies: [reducedMotion], revertOnUpdate: true });

  return (
    <div ref={sceneRef} aria-hidden="true" className="relative mx-auto flex h-full w-full max-w-[620px] items-center justify-center [perspective:1000px]">
      <div className="pointer-events-none absolute inset-[10%] rounded-full bg-[#16A34A]/20 blur-[65px]" />
      <div ref={codeRef} className="absolute left-0 top-[17%] z-0 hidden w-[33%] rotate-[-3deg] opacity-80 sm:block"><CodePanel cursorBlink={!reducedMotion} className="w-full" /></div>
      <div ref={laptopRef} className="relative z-10 w-[88%] max-w-[570px] aspect-[1.38] will-change-transform">
        <LaptopFrame className="h-full w-full">
          <div className="relative h-full w-full">
            <div ref={wireframeRef} className="absolute inset-0 opacity-100"><UiSkeleton /></div>
            <div ref={liveRef} className="absolute inset-0 opacity-0"><UiSkeleton live /></div>
          </div>
        </LaptopFrame>
      </div>
      <div ref={phoneRef} className="absolute bottom-[8%] right-[1%] z-20 h-[34%] min-h-[108px] w-[25%] min-w-[72px] max-w-[128px] opacity-0 sm:bottom-[3%] sm:right-[1%] sm:h-[34%] sm:w-[24%] sm:max-w-[132px]">
        <PhoneFrame className="h-full w-full"><CodePanel cursorBlink={!reducedMotion} className="h-full w-full border-0 p-1.5 sm:p-2" /></PhoneFrame>
      </div>
      <div ref={shieldRef} className="absolute right-[4%] top-[12%] z-30 h-11 w-10 drop-shadow-[0_8px_16px_rgba(34,197,94,.3)] opacity-0 sm:right-[10%] sm:top-[9%] sm:h-14 sm:w-12"><ShieldBadge className="h-full w-full" /></div>
    </div>
  );
}

export function WebsiteHero({ content }: { content: WebsiteDevelopmentContent }) {
  const reducedMotion = useReducedMotion();
  return (
    <ServicePageHero
      id="website-hero-title"
      service={content.hero.eyebrow}
      lines={content.hero.lines}
      text={content.hero.text}
      visual={<WebsiteBuildScene reducedMotion={reducedMotion} />}
    />
  );
}
