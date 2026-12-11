import { NextResponse } from 'next/server';
import { z } from 'zod';
import { saveLead } from '@/lib/storage';
import { sendLeadNotifications } from '@/lib/mailer';
import { emailNotificationsEnabled } from '@/lib/admin/settings';
import { clientIp, rateLimited, sameOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BODY_BYTES = 20 * 1024;

const leadSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  email: z.string().trim().max(254, 'Email is too long').email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .max(30, 'Please enter a valid phone number')
    .regex(/^[+\d\s().-]+$/, 'Please enter a valid phone number')
    .refine((v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15;
    }, 'Please enter a valid phone number'),
  service: z.string().trim().min(2, 'Please select a service').max(150),
  message: z.string().trim().max(3000, 'Message is too long').optional().default(''),
  source: z.string().trim().max(120).optional().default('modal'),
});

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  const length = Number(req.headers.get('content-length'));
  if (!Number.isFinite(length) || length <= 0 || length > MAX_BODY_BYTES) {
    return NextResponse.json({ success: false, message: 'Request too large' }, { status: 413 });
  }

  try {
    if (await rateLimited('lead', clientIp(req), 5, 10 * 60_000)) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ success: false, message: 'Request too large' }, { status: 413 });
    }
    const validatedData = leadSchema.parse(JSON.parse(raw));
    let sourcePage = '';
    try { const referer = req.headers.get('referer'); if (referer) sourcePage = new URL(referer).pathname.slice(0, 500); } catch { /* Ignore malformed referrer. */ }
    const savedLead = await saveLead({ ...validatedData, sourcePage });

    // Send emails in the background (does not block the HTTP response).
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && await emailNotificationsEnabled().catch(() => false)) sendLeadNotifications(savedLead).catch(() => { console.error('Lead notification failed'); });

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you! Your request has been received. Our team will contact you within 24 hours.',
        data: { id: savedLead.id },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          errors: error.issues.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        },
        { status: 400 }
      );
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 });
    }
    return NextResponse.json(
      { success: false, message: 'Unable to submit your request. Please try again.' },
      { status: 500 }
    );
  }
}
