export const contactPage = {
  slug: 'contact',
  hero: {
    title: 'Contact Us!',
    subtitle: 'Let’s Talk',
    text: 'Tell us about your business, your goals and what you’re looking for. Our team will get in touch to help you find the right solution.',
  },
  form: {
    fields: {
      name: 'Full Name',
      company: 'Company Name',
      phone: 'Phone Number',
      email: 'Email Address',
      service: 'Select a Service',
      message: 'Your Message',
    },
    button: 'Get in Touch',
  },
  cta: {
    title: 'Ready to Take Your Business to the Next Level?',
    text: 'Let’s connect and make it happen.',
  },
  required: {
    name: true,
    company: false,
    phone: true,
    email: true,
    service: false,
    message: true,
  },
  states: {
    // TODO(owner): replace with approved copy
    success: 'Thank you. We will get in touch with you shortly.',
    // TODO(owner): replace with approved copy
    error: 'Something went wrong. Please try again.',
    fieldErrors: {
      // TODO(owner): replace with approved copy
      required: 'This field is required.',
      // TODO(owner): replace with approved copy
      email: 'Enter a valid email address.',
      // TODO(owner): replace with approved copy
      phone: 'Enter a valid phone number.',
    },
  },
} as const;

export const map = {
  embedUrl: process.env.NEXT_PUBLIC_GOOGLE_MAP_EMBED_URL ?? '',
} as const;

export type ContactField = keyof typeof contactPage.form.fields;

export type ContactValues = Record<ContactField, string> & { company_website: string };

export const emptyContactValues: ContactValues = {
  name: '',
  company: '',
  phone: '',
  email: '',
  service: '',
  message: '',
  company_website: '',
};
