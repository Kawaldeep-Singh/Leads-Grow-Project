import { marketingAutomation, type MarketingAutomationContent } from './marketing-automation';
import { digitalMarketing } from './digital-marketing';
import { websiteDevelopment, type WebsiteDevelopmentContent } from './website-development';
import { appDevelopment, type AppDevelopmentContent } from './app-development';
import { creativeDesigning, type CreativeDesigningContent } from './creative-designing';
import { performanceMarketing, type PerformanceMarketingContent } from './performance-marketing';
import { affiliateMarketing, type AffiliateMarketingContent } from './affiliate-marketing';
import { offlineMarketing, type OfflineMarketingContent } from './offline-marketing';
import type { ServicePageContent as LegacyServicePageContent } from './types';

export type DigitalMarketingContent = Omit<LegacyServicePageContent, 'slug'> & { slug: 'digital-marketing' };
export type ServicePageContent = DigitalMarketingContent | WebsiteDevelopmentContent | AppDevelopmentContent | CreativeDesigningContent | PerformanceMarketingContent | AffiliateMarketingContent | OfflineMarketingContent | MarketingAutomationContent;

export const servicePages: Record<string, ServicePageContent> = {
  [digitalMarketing.slug]: digitalMarketing,
  [websiteDevelopment.slug]: websiteDevelopment,
  [appDevelopment.slug]: appDevelopment,
  [creativeDesigning.slug]: creativeDesigning,
  [performanceMarketing.slug]: performanceMarketing,
  [affiliateMarketing.slug]: affiliateMarketing,
  [offlineMarketing.slug]: offlineMarketing,
  [marketingAutomation.slug]: marketingAutomation,
};

export { digitalMarketing, websiteDevelopment, appDevelopment, creativeDesigning, performanceMarketing, affiliateMarketing, offlineMarketing };
export type { WebsiteDevelopmentContent, AppDevelopmentContent, CreativeDesigningContent, PerformanceMarketingContent, AffiliateMarketingContent, OfflineMarketingContent };
