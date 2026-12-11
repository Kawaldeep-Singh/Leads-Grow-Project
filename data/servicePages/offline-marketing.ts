export const offlineMarketing = {
  slug: 'offline-marketing',
  hero: {
    eyebrow: 'Offline Marketing',
    lines: ['Connect with People', 'Beyond the', 'Digital World.'],
    text: 'We help your business reach more people through printing, outdoor advertising, branding and ground promotions.',
  },
  why: {
    title: 'Why Offline Marketing?',
    text: 'Offline marketing helps your business connect with people beyond digital platforms. It makes your brand visible in everyday places, creates awareness and helps you reach customers directly.',
    subLabel: 'Benefits of Offline Marketing',
    points: [
      'Reach Local Customers',
      'Build Brand Awareness',
      'Create Strong Brand Visibility',
      'Connect with People Directly',
      'Build Trust & Recognition',
      'Promote Your Business Locally',
    ],
  },
  approach: {
    title: 'Our Offline Marketing Approach',
    text: 'Every business has different marketing needs. We understand your goals, identify the right locations and advertising methods, and plan offline campaigns that help your brand reach the right people.',
    subLabel: 'Our Approach',
    steps: [
      'Understand Your Business & Goals',
      'Identify the Target Audience',
      'Select the Right Advertising Channels',
      'Plan Locations & Campaigns',
      'Create Marketing Materials',
      'Execute Offline Campaigns',
      'Monitor & Review Results',
    ],
  },
  offer: {
    title: 'What We Offer',
    text: 'We provide complete offline marketing solutions, from creative printing and outdoor advertising to vehicle branding, society promotions and on-ground activities. We help businesses promote their brands across multiple locations and customer touchpoints.',
    subLabel: 'Our Services',
    items: [
      { title: 'Printing & Promotional Materials', text: 'Flyers, pamphlets, brochures, sunpack boards, stickers, banners, standees, posters & much more.' },
      { title: 'Lift & Society Advertising', text: 'Lift branding, society branding, lobby advertising and residential promotions.' },
      { title: 'Auto & Vehicle Advertising', text: 'Auto, e-rickshaw, cab and bus branding.' },
      { title: 'Outdoor Hoarding Advertising', text: 'Hoardings, billboards, unipoles and pole kiosks.' },
      { title: 'Ground Promotions', text: 'Leaflet distribution, door-to-door campaigns, product sampling and brand activations.' },
      { title: 'Retail & Shop Branding', text: 'Shop signage, storefront branding, window graphics and in-store displays.' },
      { title: 'Promotional Merchandise', text: 'T-shirts, caps, bags, diaries, pens and corporate gifts.' },
    ],
  },
  cta: {
    title: 'Get in Touch', // TODO(owner): replace with approved copy
    button: 'Talk to Our Experts', // TODO(owner): replace with approved copy
  },
  showSubLabels: false,
  sections: ['hero', 'why', 'approach', 'offer', 'whyLeadsGrow', 'industries', 'cta'],
} as const;

export type OfflineMarketingContent = typeof offlineMarketing;
