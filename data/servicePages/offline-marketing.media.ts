export type OfflineMarketingServiceKey = 'printing' | 'lift' | 'vehicle' | 'hoarding' | 'ground' | 'retail' | 'merchandise';

// The requested photo files are not present in public/images/offline-marketing yet.
// Keep photo null so the page uses its illustrated fallback without requesting missing files.
export const offlineMarketingMedia: readonly { key: OfflineMarketingServiceKey; photo: null; focalPoint: string }[] = [
  { key: 'printing', photo: null, focalPoint: '50% 50%' },
  { key: 'lift', photo: null, focalPoint: '50% 50%' },
  { key: 'vehicle', photo: null, focalPoint: '50% 50%' },
  { key: 'hoarding', photo: null, focalPoint: '50% 50%' },
  { key: 'ground', photo: null, focalPoint: '50% 50%' },
  { key: 'retail', photo: null, focalPoint: '50% 50%' },
  { key: 'merchandise', photo: null, focalPoint: '50% 50%' },
];
