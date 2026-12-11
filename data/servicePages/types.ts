export type HeroLines = readonly [string, string, string];

export interface ServicePageContent {
  slug: string;
  hero: {
    eyebrow: string;
    /** Exactly three headline lines: plain, outline, green. */
    lines: HeroLines;
    text: string;
  };
  what: {
    title: string;
    paragraphs: readonly string[];
  };
  services: {
    eyebrow: string;
    title: string;
    count: string;
    items: readonly ServiceChannel[];
  };
  why: {
    eyebrow: string;
    title: string;
    stats: readonly { value: string; label: string }[];
  };
  process: {
    eyebrow: string;
    title: string;
    steps: readonly { title: string; text: string }[];
  };
  industries: { title: string };
  cta: {
    eyebrow: string;
    title: string;
    text: string;
    button: string;
  };
}

export interface ServiceChannel {
  n: string;
  tag: string;
  name: string;
}
