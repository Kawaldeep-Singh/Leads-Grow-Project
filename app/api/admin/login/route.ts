import { NextResponse } from 'next/server';
import { timingSafeEqual, createHash } from 'node:crypto';
import { checkPassword, COOKIE, createSession } from '@/lib/admin/auth';
import { clearRateLimit, clientIp, rateLimited, sameOrigin } from '@/lib/security';

export const runtime = 'nodejs';

const WINDOW_MS = 15 * 60_000;
const PER_IP_ATTEMPTS = 5;
// The IP can be faked through headers when there is no trusted proxy, so a
// global cap on attempts also protects the single admin account.
const GLOBAL_ATTEMPTS = 20;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const ip = clientIp(req);
    const [ipBlocked, globalBlocked] = await Promise.all([
      rateLimited('admin-login-ip', ip, PER_IP_ATTEMPTS, WINDOW_MS),
      rateLimited('admin-login-global', 'all', GLOBAL_ATTEMPTS, WINDOW_MS),
    ]);
    if (ipBlocked || globalBlocked) return NextResponse.json({ error: 'Try again later' }, { status: 429 });

    const input = await req.json();
    const email = String(input.email || '').trim().toLowerCase();
    const password = String(input.password || '');
    const expected = process.env.ADMIN_LOGIN_EMAIL?.trim().toLowerCase() || '';
    const hash = process.env.ADMIN_PASSWORD_HASH || '';
    const emailMatches = timingSafeEqual(
      createHash('sha256').update(email).digest(),
      createHash('sha256').update(expected).digest()
    );
    if (!expected || !hash || !emailMatches || !checkPassword(password, hash)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await Promise.all([clearRateLimit('admin-login-ip', ip), clearRateLimit('admin-login-global', 'all')]);
    const token = await createSession();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 8 * 3600,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Login unavailable' }, { status: 503 });
  }
}
