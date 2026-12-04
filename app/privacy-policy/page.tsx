import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';
import { privacyPolicy } from '@/data/legal/privacy-policy';

function descriptionAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, '').trimEnd();
}

export function generateMetadata(): Metadata {
  return {
    title: 'Privacy Policy | LeadsGrow',
    description: descriptionAtWordBoundary(privacyPolicy.sections[0].text, 155),
    alternates: { canonical: '/privacy-policy' },
    robots: { index: true, follow: true },
  };
}

export default function PrivacyPolicyRoute() {
  return <LegalPage title={privacyPolicy.title} updated={privacyPolicy.updated} sections={privacyPolicy.sections} />;
}
