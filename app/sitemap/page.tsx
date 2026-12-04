import type { Metadata } from 'next';
import { SitemapPage } from '@/components/sitemap/SitemapPage';

export const metadata: Metadata = {
  title: 'Sitemap | LeadsGrow',
  description: 'Explore Leads Grow and find the services, solutions and information you’re looking for.',
  alternates: { canonical: '/sitemap' },
  robots: { index: true, follow: true },
};

export default function SitemapRoute() {
  return <SitemapPage />;
}
