import { NextResponse } from 'next/server';
import { z } from 'zod';
import { saveLead } from '@/lib/storage';
import { sendLeadNotifications } from '@/lib/mailer';
import { emailNotificationsEnabled } from '@/lib/admin/settings';

export const dynamic = 'force-dynamic';

const leadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  service: z.string().min(2, 'Please select a service'),
  message: z.string().optional().default(''),
  source: z.string().trim().max(120).optional().default('modal'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = leadSchema.parse(body);
    let sourcePage = '';
    try { const referer = req.headers.get('referer'); if (referer) sourcePage = new URL(referer).pathname.slice(0, 500); } catch { /* Ignore malformed referrer. */ }
    const savedLead = await saveLead({ ...validatedData, sourcePage });

    // Asynchronously send emails (does not block HTTP response)
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && await emailNotificationsEnabled().catch(() => false)) sendLeadNotifications(savedLead).catch(() => { console.error('Lead notification failed'); });

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you! Your request has been received. Our team will contact you within 24 hours.',
        data: { id: savedLead.id },
      },
      { status: 201 }
    );
  } catch (error: any) {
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
    return NextResponse.json(
      { success: false, message: 'Unable to submit your request. Please try again.' },
      { status: 500 }
    );
  }
}
