import type { CSSProperties } from 'react';

type Tone = 'dark' | 'light';
type Variant = 'aurora' | 'orbs' | 'rings' | 'shapes';

const SHAPES = [ // fixed seeded layout (no random at render): x/y in %, size px, drift
  { x: 6,  y: 14, s: 18, k: 'ring', dx: '10px', dy: '-12px', dr: '4deg',  d: 9,  de: 0   },
  { x: 92, y: 22, s: 14, k: 'plus', dx: '-8px', dy: '10px',  dr: '-6deg', d: 11, de: 1.2 },
  { x: 14, y: 78, s: 22, k: 'dot',  dx: '12px', dy: '-8px',  dr: '0deg',  d: 8,  de: 2.1 },
  { x: 86, y: 70, s: 20, k: 'ring', dx: '-10px',dy: '-10px', dr: '5deg',  d: 10, de: .6  },
  { x: 48, y: 8,  s: 12, k: 'plus', dx: '6px',  dy: '12px',  dr: '8deg',  d: 12, de: 1.8 },
  { x: 60, y: 92, s: 16, k: 'dot',  dx: '-6px', dy: '-12px', dr: '0deg',  d: 9,  de: 2.7 },
] as const;

export function AmbientBackdrop({ variant = 'aurora', tone = 'dark' }: { variant?: Variant; tone?: Tone }) {
  const g = tone === 'dark' ? 'rgba(34,197,94,.16)' : 'rgba(34,197,94,.12)';
  const l = tone === 'dark' ? 'rgba(182,242,61,.08)' : 'rgba(182,242,61,.14)';
  const stroke = tone === 'dark' ? 'rgba(255,255,255,.22)' : 'rgba(11,15,13,.14)';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" style={{ zIndex: 0 }}>
      {(variant === 'aurora' || variant === 'orbs') && (
        <>
          <div className="amb-aurora absolute -left-[10%] -top-[20%] h-[70%] w-[60%] rounded-full"
               style={{ background: `radial-gradient(closest-side, ${g}, transparent 70%)`, ['--dur' as string]: '24s' } as CSSProperties} />
          <div className="amb-aurora absolute -bottom-[25%] -right-[10%] h-[70%] w-[55%] rounded-full"
               style={{ background: `radial-gradient(closest-side, ${l}, transparent 70%)`, ['--dur' as string]: '30s', animationDelay: '-9s' } as CSSProperties} />
        </>
      )}
      {variant === 'rings' && (
        <div className="absolute right-[6%] top-[12%] h-[420px] w-[420px] max-md:h-[260px] max-md:w-[260px]">
          {[0, 2, 4].map((d) => (
            <span key={d} className="amb-ring absolute inset-0 rounded-full border"
                  style={{ borderColor: stroke, ['--amb-delay' as string]: `${d}s`, ['--dur' as string]: '7s', ['--ro' as string]: '.35' } as CSSProperties} />
          ))}
        </div>
      )}
      {variant === 'shapes' &&
        SHAPES.map((p, i) => (
          <span key={i} className="amb-float amb-desktop-only absolute"
                style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, opacity: .7,
                         ['--dx' as string]: p.dx, ['--dy' as string]: p.dy, ['--dr' as string]: p.dr, ['--dur' as string]: `${p.d}s`, ['--amb-delay' as string]: `${p.de}s` } as CSSProperties}>
            {p.k === 'ring' && <span className="block h-full w-full rounded-full border-2" style={{ borderColor: stroke }} />}
            {p.k === 'dot' && <span className="block h-full w-full rounded-full" style={{ background: tone === 'dark' ? 'rgba(182,242,61,.55)' : 'rgba(22,163,74,.45)' }} />}
            {p.k === 'plus' && (
              <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke={tone === 'dark' ? 'rgba(34,197,94,.7)' : 'rgba(22,163,74,.6)'} strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 3v18M3 12h18" />
              </svg>
            )}
          </span>
        ))}
    </div>
  );
}
