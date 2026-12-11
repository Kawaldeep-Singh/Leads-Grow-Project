'use client';

import '@/components/service-page/section-heading.css';

/**
 * Section label for the About page. Uses the same pill as the service pages
 * (.svc-eyebrow), so both read as one system; only the colours follow the
 * section background.
 */
type SectionLabelTone = 'dark' | 'light' | 'green' | 'ink';

// dark/light/ink: the standard green pill. green: on a green background, so an ink pill.
const toneStyles: Record<SectionLabelTone, { pill: string; dot: string }> = {
  dark: { pill: '', dot: '' },
  light: { pill: '', dot: '' },
  ink: { pill: '', dot: '' },
  green: { pill: '!bg-[#0B0F0D] !text-white', dot: '!bg-[#22C55E]' },
};

export function SectionLabel({ children, tone }: { children: string; tone: SectionLabelTone }) {
  const colors = toneStyles[tone];
  return (
    <div className="mb-[22px] flex" data-section-label>
      <span className={`svc-eyebrow ${colors.pill}`}>
        <span aria-hidden="true" className={`svc-eyebrow__dot ${colors.dot}`} />
        {children}
      </span>
    </div>
  );
}
