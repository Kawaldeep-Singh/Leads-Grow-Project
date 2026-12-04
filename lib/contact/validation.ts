import type { ContactField, ContactValues } from '@/data/contact';

export type ContactValidationCopy = {
  required: string;
  email: string;
  phone: string;
};

export type ContactRequired = Record<ContactField, boolean>;
export type ContactErrors = Partial<Record<ContactField, string>>;

export function cleanContactValue(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
}

export function normalizeContactValues(values: ContactValues): ContactValues {
  return {
    name: cleanContactValue(values.name),
    company: cleanContactValue(values.company),
    phone: cleanContactValue(values.phone),
    email: cleanContactValue(values.email),
    service: cleanContactValue(values.service),
    message: cleanContactValue(values.message),
    company_website: cleanContactValue(values.company_website),
  };
}

export function validateContact(
  values: ContactValues,
  required: ContactRequired,
  copy: ContactValidationCopy,
): ContactErrors {
  const clean = normalizeContactValues(values);
  const errors: ContactErrors = {};

  if (required.name && !clean.name) errors.name = copy.required;
  else if (clean.name && (clean.name.length < 2 || clean.name.length > 80)) errors.name = copy.required;

  if (clean.company.length > 120) errors.company = copy.required;

  const phoneDigits = clean.phone.replace(/\D/g, '');
  const phoneCharsOkay = /^\+?[0-9\s()\-]+$/.test(clean.phone);
  if (required.phone && !clean.phone) errors.phone = copy.required;
  else if (clean.phone && (!phoneCharsOkay || phoneDigits.length < 10 || phoneDigits.length > 15)) errors.phone = copy.phone;

  const emailOkay = clean.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean.email);
  if (required.email && !clean.email) errors.email = copy.required;
  else if (clean.email && !emailOkay) errors.email = copy.email;

  if (required.service && !clean.service) errors.service = copy.required;

  if (required.message && !clean.message) errors.message = copy.required;
  else if (clean.message && (clean.message.length < 10 || clean.message.length > 2000)) errors.message = copy.required;

  return errors;
}

export function validateContactField(
  field: ContactField,
  values: ContactValues,
  required: ContactRequired,
  copy: ContactValidationCopy,
): string | undefined {
  return validateContact(values, required, copy)[field];
}
