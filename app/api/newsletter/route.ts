import { NextResponse } from 'next/server';
import { z } from 'zod';
import { saveNewsletter } from '@/lib/storage';
import { clientIp, rateLimited, sameOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BODY_BYTES = 2 * 1024;

const newsletterSchema = z.object({
  email: z.string().trim().max(254, 'Please enter a valid email address').email('Please enter a valid email address'),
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
    if (await rateLimited('newsletter', clientIp(req), 5, 60 * 60_000)) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ success: false, message: 'Request too large' }, { status: 413 });
    }
    const { email } = newsletterSchema.parse(JSON.parse(raw));
    const subscriber = await saveNewsletter(email);

    return NextResponse.json(
      {
        success: true,
        message: 'Successfully subscribed to the LeadsGrow newsletter!',
        data: { id: subscriber.id },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: error.issues[0]?.message || 'Please enter a valid email address',
        },
        { status: 400 }
      );
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, message: 'Please enter a valid email address' }, { status: 400 });
    }
    return NextResponse.json(
      { success: false, message: 'Unable to subscribe. Please try again.' },
      { status: 500 }
    );
  }
}
