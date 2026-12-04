'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type FormEvent, type RefCallback } from 'react';
import { HiArrowRight, HiCheck, HiChevronDown } from 'react-icons/hi2';
import { servicesData } from '@/data/services';
import { contactPage, emptyContactValues, type ContactField, type ContactValues } from '@/data/contact';
import { normalizeContactValues, validateContact, validateContactField, type ContactErrors } from '@/lib/contact/validation';

const DRAFT_KEY = 'leadsgrow-contact-draft';

function ContactSuccessPanel({ reducedMotion }: { reducedMotion: boolean | null }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => panel.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <motion.div ref={panel} key="success" id="contact-success" className="contact-success" role="status" tabIndex={-1} initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.45 }}>
      <span className="contact-success-icon" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="45"/><path d="m28 51 15 15 30-33"/></svg></span>
      <svg className="contact-success-plane" viewBox="0 0 64 48" fill="none" aria-hidden="true"><path d="m4 20 54-16-24 40-8-15L4 20Z" stroke="url(#success-plane-gradient)" strokeWidth="2.5" strokeLinejoin="round"/><path d="m26 29 32-25-24 40-8-15Z" stroke="url(#success-plane-gradient)" strokeWidth="2"/><defs><linearGradient id="success-plane-gradient" x1="4" y1="44" x2="58" y2="4" gradientUnits="userSpaceOnUse"><stop stopColor="#16A34A"/><stop offset="1" stopColor="#B6F23D"/></linearGradient></defs></svg>
      <p>{contactPage.states.success}</p>
    </motion.div>
  );
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(emptyContactValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const inFlight = useRef(false);
  const fieldRefs = useRef<Partial<Record<ContactField, HTMLElement>>>({});
  const firstMountedAt = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    firstMountedAt.current = Date.now();
    setHasMounted(true);
    try {
      const draft = sessionStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed: Partial<ContactValues> = JSON.parse(draft);
        const safeDraft = { ...emptyContactValues };
        (['name', 'company', 'phone', 'email', 'service', 'message'] as const).forEach((field) => {
          if (typeof parsed[field] === 'string') safeDraft[field] = parsed[field] as string;
        });
        setValues(normalizeContactValues(safeDraft));
      }
    } catch {
      // Draft storage is best effort only.
    }

    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get('service')?.trim().toLowerCase();
    if (requestedService) {
      const match = servicesData.find((service) => service.slug.toLowerCase() === requestedService || service.title.toLowerCase() === requestedService);
      if (match) setValues((current) => ({ ...current, service: match.title }));
    }
  }, []);

  useEffect(() => {
    if (!hasMounted || isSuccess) return;
    try {
      const { company_website: _honeypot, ...draft } = values;
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Draft storage can be unavailable in private browsing modes.
    }
  }, [hasMounted, isSuccess, values]);

  const textareaRef: RefCallback<HTMLTextAreaElement> = useCallback((node) => {
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, parseFloat(getComputedStyle(node).lineHeight) * 10 + 40)}px`;
  }, []);

  const setFieldRef = (field: ContactField): RefCallback<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> => (node) => {
    if (node) fieldRefs.current[field] = node;
  };

  const updateField = (field: keyof ContactValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (field !== 'company_website' && errors[field as ContactField]) {
      setErrors((current) => ({ ...current, [field]: validateContactField(field as ContactField, { ...values, [field]: value }, contactPage.required, contactPage.states.fieldErrors) }));
    }
  };

  const firstError = Object.keys(errors).find((field) => Boolean(errors[field as ContactField])) as ContactField | undefined;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;
    if (values.company_website.trim()) return;

    const clean = normalizeContactValues(values);
    const nextErrors = validateContact(clean, contactPage.required, contactPage.states.fieldErrors);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      fieldRefs.current[Object.keys(nextErrors)[0] as ContactField]?.focus();
      return;
    }

    inFlight.current = true;
    setIsSubmitting(true);
    setSubmitError(false);
    try {
      const companyLine = clean.company ? `Company Name: ${escapeHtml(clean.company)}\n\n` : '';
      const payload = {
        name: escapeHtml(clean.name),
        email: clean.email,
        phone: clean.phone,
        service: clean.service || 'General Consultation',
        message: `${companyLine}${escapeHtml(clean.message)}`,
        source: 'custom',
      };
      if (JSON.stringify(payload).length > 20 * 1024) throw new Error('request-size');

      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('submission-failed');
      setValues(clean);
      setIsSuccess(true);
      setErrors({});
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* Best effort draft cleanup. */ }
    } catch {
      setSubmitError(true);
      const banner = document.getElementById('contact-error-banner');
      window.requestAnimationFrame(() => banner?.focus());
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  };

  const fieldError = (field: ContactField) => errors[field];
  const fieldProps = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    'aria-invalid': Boolean(fieldError(field)),
    'aria-describedby': fieldError(field) ? `contact-${field}-error` : undefined,
    'data-valid': values[field].trim() && !fieldError(field) ? 'true' : 'false',
    onBlur: () => setErrors((current) => ({ ...current, [field]: validateContactField(field, values, contactPage.required, contactPage.states.fieldErrors) })),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => updateField(field, event.target.value),
  });

  const renderError = (field: ContactField) => fieldError(field) ? <span className="contact-field-error" id={`contact-${field}-error`} role={firstError === field ? 'alert' : undefined}>{fieldError(field)}</span> : null;

  return (
    <div className="contact-form-card">
      <AnimatePresence mode="wait" initial={false}>
        {isSuccess ? (
          <ContactSuccessPanel key="success" reducedMotion={reducedMotion} />
        ) : (
          <motion.form key="form" id="contact-form" noValidate aria-busy={isSubmitting} onSubmit={submit} className="contact-form" initial={false}>
            <div className="contact-form-grid">
              <div className="contact-field-wrap">
                <div className="contact-field-shell">
                  <input {...fieldProps('name')} ref={setFieldRef('name') as RefCallback<HTMLInputElement>} type="text" autoComplete="name" placeholder=" " value={values.name} required={contactPage.required.name} />
                  <label htmlFor="contact-name">{contactPage.form.fields.name}</label>
                  <HiCheck className="contact-valid-check" aria-hidden="true" />
                </div>{renderError('name')}
              </div>
              <div className="contact-field-wrap">
                <div className="contact-field-shell">
                  <input {...fieldProps('company')} ref={setFieldRef('company') as RefCallback<HTMLInputElement>} type="text" autoComplete="organization" placeholder=" " value={values.company} required={contactPage.required.company} />
                  <label htmlFor="contact-company">{contactPage.form.fields.company}</label>
                  <HiCheck className="contact-valid-check" aria-hidden="true" />
                </div>{renderError('company')}
              </div>
              <div className="contact-field-wrap">
                <div className="contact-field-shell">
                  <input {...fieldProps('phone')} ref={setFieldRef('phone') as RefCallback<HTMLInputElement>} type="tel" inputMode="tel" autoComplete="tel" placeholder=" " value={values.phone} required={contactPage.required.phone} />
                  <label htmlFor="contact-phone">{contactPage.form.fields.phone}</label>
                  <HiCheck className="contact-valid-check" aria-hidden="true" />
                </div>{renderError('phone')}
              </div>
              <div className="contact-field-wrap">
                <div className="contact-field-shell">
                  <input {...fieldProps('email')} ref={setFieldRef('email') as RefCallback<HTMLInputElement>} type="email" autoComplete="email" placeholder=" " value={values.email} required={contactPage.required.email} />
                  <label htmlFor="contact-email">{contactPage.form.fields.email}</label>
                  <HiCheck className="contact-valid-check" aria-hidden="true" />
                </div>{renderError('email')}
              </div>
              <div className="contact-field-wrap contact-field-wide">
                <div className="contact-field-shell contact-select-shell">
                  <select {...fieldProps('service')} ref={setFieldRef('service') as RefCallback<HTMLSelectElement>} data-has-value={values.service ? 'true' : 'false'} value={values.service} required={contactPage.required.service}>
                    <option value="" disabled>{contactPage.form.fields.service}</option>
                    {servicesData.map((service) => <option key={service.slug} value={service.title}>{service.title}</option>)}
                  </select>
                  <label htmlFor="contact-service">{contactPage.form.fields.service}</label>
                  <HiChevronDown className="contact-select-chevron" aria-hidden="true" />
                </div>{renderError('service')}
              </div>
              <div className="contact-field-wrap contact-field-wide">
                <div className="contact-field-shell contact-message-shell">
                  <textarea {...fieldProps('message')} ref={(node) => { setFieldRef('message')(node); textareaRef(node); }} rows={5} placeholder=" " value={values.message} required={contactPage.required.message} maxLength={2000} />
                  <label htmlFor="contact-message">{contactPage.form.fields.message}</label>
                </div>{renderError('message')}
              </div>
            </div>

            <div className="contact-honeypot" aria-hidden="true"><input name="company_website" autoComplete="off" tabIndex={-1} value={values.company_website} onChange={(event) => updateField('company_website', event.target.value)} /></div>
            <div className="contact-form-bottom">
              <div className="contact-form-feedback">
                <span id="contact-error-banner" tabIndex={-1} role={submitError ? 'alert' : undefined} className={`contact-submit-error${submitError ? ' is-visible' : ''}`}>{submitError ? contactPage.states.error : ''}</span>
              </div>
              <button className="contact-submit" type="submit" disabled={isSubmitting}>
                <span>{contactPage.form.button}</span>
                <span className="contact-submit-icon" aria-hidden="true">{isSubmitting ? <span className="contact-spinner" /> : <HiArrowRight />}</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
