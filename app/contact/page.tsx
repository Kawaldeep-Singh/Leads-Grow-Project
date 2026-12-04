import type { Metadata } from 'next';
import { ContactPage } from '@/components/contact/ContactPage';
import { contactPage } from '@/data/contact';

export const metadata: Metadata = {
  title: 'Contact Us | LeadsGrow',
  description: contactPage.hero.text,
  alternates: { canonical: '/contact' },
  robots: { index: true, follow: true },
};

const contactJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact Us | LeadsGrow',
  url: 'https://leadsgrow.com/contact',
};

export default function ContactRoute() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }} />
      <ContactPage />
    </>
  );
}
