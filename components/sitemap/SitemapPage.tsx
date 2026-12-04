'use client';

import Link from 'next/link';
import { HiArrowUpRight } from 'react-icons/hi2';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { servicesData } from '@/data/services';
import './sitemap.css';

const pageGroups = [
  {
    title: 'Main Pages',
    className: 'sitemap-card-main',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  {
    title: 'Our Services',
    className: 'sitemap-card-services',
    links: servicesData.map(({ title, slug }) => ({ label: title, href: `/services/${slug}` })),
  },
  {
    title: 'Quick Links',
    className: 'sitemap-card-quick',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-and-conditions' },
      { label: 'Sitemap', href: '/sitemap' },
    ],
  },
];

export function SitemapPage() {
  return (
    <div className="sitemap-page">
      <Header theme="dark" onOpenAudit={() => undefined} />
      <main>
        <section className="sitemap-hero" aria-labelledby="sitemap-title">
          <div className="sitemap-container sitemap-hero-inner">
            <div className="sitemap-hero-copy">
              <p className="sitemap-eyebrow"><span aria-hidden="true" /> LeadsGrow</p>
              <h1 id="sitemap-title">Explore Our <span>Website</span></h1>
              <p className="sitemap-intro">Find the services, solutions and information you’re looking for. Explore Leads Grow and discover how we help businesses grow.</p>
            </div>
            <div className="sitemap-graphic" aria-hidden="true">
              <span className="sitemap-graphic-line sitemap-graphic-line-one" />
              <span className="sitemap-graphic-line sitemap-graphic-line-two" />
              <span className="sitemap-graphic-line sitemap-graphic-line-three" />
              <span className="sitemap-graphic-node sitemap-graphic-root" />
              <span className="sitemap-graphic-node sitemap-graphic-node-one" />
              <span className="sitemap-graphic-node sitemap-graphic-node-two" />
              <span className="sitemap-graphic-node sitemap-graphic-node-three" />
              <span className="sitemap-graphic-node sitemap-graphic-node-four" />
              <span className="sitemap-graphic-node sitemap-graphic-node-five" />
            </div>
          </div>
        </section>

        <section className="sitemap-links-section" aria-labelledby="sitemap-links-title">
          <div className="sitemap-container">
            <div className="sitemap-section-heading">
              <span className="sitemap-section-rule" aria-hidden="true" />
              <h2 id="sitemap-links-title">Page Links</h2>
            </div>
            <div className="sitemap-groups">
              {pageGroups.map((group, groupIndex) => (
                <section className={`sitemap-card ${group.className}`} key={group.title} aria-labelledby={`sitemap-group-${groupIndex}`}>
                  <div className="sitemap-card-heading">
                    <span className="sitemap-card-index" aria-hidden="true">0{groupIndex + 1}</span>
                    <h3 id={`sitemap-group-${groupIndex}`}>{group.title}</h3>
                  </div>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} aria-current={link.href === '/sitemap' ? 'page' : undefined}>
                          <span>{link.label}</span>
                          <HiArrowUpRight aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
