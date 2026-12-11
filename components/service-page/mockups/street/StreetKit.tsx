import type { SVGProps } from 'react';
import type { OfflineMarketingServiceKey } from '@/data/servicePages/offline-marketing.media';

type SvgProps = SVGProps<SVGSVGElement>;

export function StreetPin({ className, ...props }: SvgProps) {
  return <svg viewBox="0 0 44 56" className={className} aria-hidden="true" {...props}><path d="M22 2C10.9 2 2 10.9 2 22c0 14.4 20 32 20 32s20-17.6 20-32C42 10.9 33.1 2 22 2Z" fill="#22C55E"/><circle cx="22" cy="21" r="8" fill="#0B0F0D"/><circle cx="22" cy="21" r="3" fill="#B6F23D"/></svg>;
}

export function SkylineLayer({ layer, className = '' }: { layer: 0 | 1 | 2; className?: string }) {
  const sets = [
    [[0,120,62],[62,78,55],[117,108,72],[189,66,58],[247,96,64],[311,72,55],[366,112,70],[436,80,58],[494,124,72],[566,74,58],[624,100,70],[694,88,72]],
    [[0,170,83],[83,140,72],[155,185,95],[250,122,74],[324,158,88],[412,126,72],[484,192,92],[576,136,72],[648,180,86],[734,150,66]],
    [[0,220,110],[110,190,95],[205,240,110],[315,175,84],[399,224,104],[503,188,98],[601,246,104],[705,198,95]],
  ] as const;
  const yBase = [185, 205, 220][layer];
  const windows = Array.from({ length: 8 }, (_, index) => index);
  return <g className={className} data-skyline-layer="true" aria-hidden="true">
    {sets[layer].map(([x, width, height], buildingIndex) => <g key={`${x}-${width}`}>
      <path d={`M${x} ${yBase}v-${height}h${width}v${height}z`} fill={['#101A15','#14231B','#192A20'][layer]} stroke="#294333" strokeOpacity=".35" />
      {windows.map((windowIndex) => <rect key={windowIndex} data-window={((buildingIndex * 3 + windowIndex * 5 + layer) % 7 === 0) ? 'lit' : undefined} x={x + 8 + (windowIndex % 3) * 15} y={yBase - height + 10 + Math.floor(windowIndex / 3) * 18} width="5" height="8" rx="1" fill="#FBBF24" fillOpacity={((buildingIndex * 3 + windowIndex * 5 + layer) % 7 === 0) ? '.62' : '.08'} />)}
    </g>)}
  </g>;
}

export function Billboard({ className = '', hideArrow = false }: { className?: string; hideArrow?: boolean }) {
  return <g className={className} aria-hidden="true"><path d="M592 214v179M574 393h36" stroke="#516158" strokeWidth="8" strokeLinecap="round"/><rect x="528" y="140" width="130" height="82" rx="5" fill="#22C55E"/><rect x="535" y="147" width="116" height="68" rx="2" fill="#E7E1D3"/>{!hideArrow && <path d="m558 181 35-20v11l34-7-34 24v-11l-35 8z" fill="#16A34A"/>}<path d="M535 220h116" stroke="#82968A" strokeWidth="4"/></g>;
}

export function ShopFront({ x = 620, y = 350, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true"><rect width="146" height="118" rx="5" fill="#1C2B22" stroke="#68806E" strokeWidth="2"/><path d="M-8 25 5 0h130l18 25z" fill="#16A34A"/><path d="M5 0h18l-13 25H-3zm42 0h18L67 25H34zm43 0h18l4 25H77zm42 0h18l17 25h-31z" fill="#B6F23D"/><rect x="15" y="40" width="52" height="68" rx="3" fill="#0B0F0D" stroke="#4B6854"/><rect x="77" y="40" width="54" height="68" rx="3" fill="#263A2D" stroke="#4B6854"/><path d="M41 41v67m64-67v67M77 74h54" stroke="#6E8875" strokeWidth="2"/><rect x="88" y="52" width="31" height="15" rx="2" fill="#E7E1D3" fillOpacity=".35"/></g>;
}

export function AutoRickshaw({ className = '' }: { className?: string }) {
  return <g className={className} aria-hidden="true"><path d="M15 50h10l6-25q3-14 18-14h50q15 0 20 15l7 24h8q8 0 8 8v17H10V59q0-9 5-9Z" fill="#16A34A" stroke="#86A393" strokeWidth="2"/><path d="m38 27 5-12h48q10 0 14 12z" fill="#14231B" stroke="#B6F23D" strokeWidth="2"/><path d="M37 31h70l4 18H32z" fill="#B6F23D"/><path d="M48 36h18v9H45zm25 0h22l2 9H73z" fill="#0B0F0D"/><path d="M15 57h9v7h-9zm106-1h14v8h-14z" fill="#FBBF24"/><circle cx="38" cy="75" r="12" fill="#0B0F0D" stroke="#94A59A" strokeWidth="3"/><circle cx="111" cy="75" r="12" fill="#0B0F0D" stroke="#94A59A" strokeWidth="3"/><path d="M9 83h132" stroke="#B6F23D" strokeWidth="2" strokeLinecap="round"/></g>;
}

export function Bus({ className = '' }: { className?: string }) {
  return <g className={className} aria-hidden="true"><rect x="0" y="5" width="58" height="30" rx="8" fill="#B6F23D" stroke="#0B0F0D" strokeWidth="2"/><rect x="7" y="10" width="15" height="9" rx="2" fill="#0B0F0D"/><rect x="27" y="10" width="15" height="9" rx="2" fill="#0B0F0D"/><circle cx="14" cy="35" r="5" fill="#0B0F0D"/><circle cx="45" cy="35" r="5" fill="#0B0F0D"/></g>;
}

export function LiftDoors({ className = '' }: { className?: string }) {
  return <g className={className} aria-hidden="true"><rect x="130" y="45" width="250" height="330" rx="10" fill="#15251B" stroke="#587061" strokeWidth="4"/><path d="M145 58h107v300H145zm113 0h107v300H258z" fill="#25382B" stroke="#789082" strokeWidth="2"/><path d="M252 58v300m6-300v300" stroke="#A8B6AC" strokeOpacity=".5" strokeWidth="2"/><rect x="319" y="87" width="18" height="66" rx="3" fill="#E7E1D3"/><path d="M323 98h10m-10 10h10m-10 10h10m-10 10h10" stroke="#16A34A" strokeWidth="3"/><circle cx="328" cy="178" r="4" fill="#B6F23D"/></g>;
}

export function Leaflet({ className = '' }: { className?: string }) {
  return <g className={className} aria-hidden="true"><path d="m180 225 180-54 69 229-180 55z" fill="#E7E1D3" stroke="#B9B2A4" strokeWidth="3"/><path d="m220 244 97-29m-88 56 122-37m-112 67 132-40m-120 72 91-28" stroke="#16A34A" strokeWidth="7" strokeLinecap="round"/><path d="m365 170 45-36 32 19-13 41" fill="#F6FAF7" stroke="#B9B2A4" strokeWidth="3"/></g>;
}

export function Person({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true"><circle cx="22" cy="14" r="12" fill="#D3BFA2"/><path d="M5 84V48q0-18 17-18h2q17 0 17 18v36z" fill="#22C55E"/><path d="M8 83h30" stroke="#0B0F0D" strokeWidth="4" strokeLinecap="round"/></g>;
}

export function StreetServiceIllustration({ kind, className = '' }: { kind: OfflineMarketingServiceKey; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className={className}>
    <defs><linearGradient id={`street-bg-${kind}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#12311F"/><stop offset="1" stopColor="#0B0F0D"/></linearGradient></defs>
    <rect width="800" height="500" fill={`url(#street-bg-${kind})`}/><circle cx="640" cy="82" r="190" fill="#22C55E" fillOpacity=".08"/><path d="M0 390h800v110H0z" fill="#080C0A"/><path d="M0 414h800" stroke="#B6F23D" strokeOpacity=".36" strokeWidth="2" strokeDasharray="18 22"/>
    <g opacity=".55"><path d="M0 372V172h115v200m10 0V120h104v252m19 0V193h132v179m292 0V143h96v229m13 0V205h104v167" fill="#101B15" stroke="#2B4433" strokeWidth="3"/><path d="M22 200h18m26 0h18m52-44h17m28 0h17m-88 67h17m28 0h17m114-8h20m32 0h20m290-37h18m34 0h18m-71 66h18m34 0h18" stroke="#FBBF24" strokeOpacity=".5" strokeWidth="7"/></g>
    <g data-service-art="true">
      {kind === 'printing' && <g aria-hidden="true"><path d="M325 356h246v24H325z" fill="#18261E" stroke="#88A18F" strokeWidth="2"/><path d="m358 326 125-74 78 110-128 60z" fill="#E7E1D3"/><path d="m384 319 91-54m-71 78 97-58m-79 80 69-42" stroke="#16A34A" strokeWidth="9" strokeLinecap="round"/><path d="m323 319 58-116 94 54-58 116z" fill="#F6FAF7"/><path d="m346 295 52-68m-35 91 53-69m-35 91 52-68" stroke="#22C55E" strokeWidth="8" strokeLinecap="round"/></g>}
      {kind === 'lift' && <LiftDoors className="drop-shadow-2xl"/>}
      {kind === 'vehicle' && <g transform="translate(285 250) scale(1.45)"><AutoRickshaw/></g>}
      {kind === 'hoarding' && <g transform="translate(-430 -138) scale(1.4)"><Billboard/></g>}
      {kind === 'ground' && <g aria-hidden="true"><rect x="235" y="348" width="330" height="22" rx="8" fill="#E7E1D3"/><path d="M260 370v70m280-70v70" stroke="#89988D" strokeWidth="8"/><Person x={185} y={256} scale={1.2}/><Person x={574} y={267} scale={1.15}/><g transform="translate(344 200) scale(.56)"><Leaflet/></g><rect x="368" y="301" width="93" height="51" rx="8" fill="#16A34A"/><circle cx="414" cy="287" r="12" fill="#E7E1D3"/><path d="M414 298v-20" stroke="#0B0F0D" strokeWidth="5" strokeLinecap="round"/></g>}
      {kind === 'retail' && <ShopFront x={320} y={260} scale={1.25}/>}
      {kind === 'merchandise' && <g aria-hidden="true"><path d="m307 255 52-30 36 18 36-18 52 30-26 48-21-10v127H354V293l-21 10z" fill="#16A34A" stroke="#8EA397" strokeWidth="4"/><path d="m360 235 11 22 24 8 24-8 11-22" fill="none" stroke="#B6F23D" strokeWidth="6"/><path d="M493 318q0-21 22-21h53v119h-76z" fill="#E7E1D3" stroke="#B5AD9E" strokeWidth="4"/><path d="M510 297q4-33 26-33t26 33" fill="none" stroke="#B6F23D" strokeWidth="8"/><rect x="230" y="383" width="54" height="8" rx="4" fill="#E7E1D3" transform="rotate(-24 230 383)"/><rect x="517" y="418" width="44" height="8" rx="4" fill="#16A34A" transform="rotate(18 517 418)"/></g>}
    </g>
  </svg>;
}

