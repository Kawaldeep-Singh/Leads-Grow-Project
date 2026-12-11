import 'server-only';
import { createHash } from 'node:crypto';
import { getDatabase } from '@/lib/mongodb';

/** True when the request's Origin header matches the Host it was sent to. */
export function sameOrigin(req: Request): boolean {
  try {
    return new URL(req.headers.get('origin') || '').host === req.headers.get('host');
  } catch {
    return false;
  }
}

/**
 * Best-effort client IP. These headers are only trustworthy when the app runs
 * behind a proxy that overwrites them (Vercel, nginx with real_ip, etc.).
 */
export function clientIp(req: Request): string {
  const real = req.headers.get('x-real-ip')?.trim();
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return (real || forwarded || 'unknown').slice(0, 100);
}

let indexesReady: Promise<unknown> | undefined;

function limitKey(bucket: string, id: string) {
  return createHash('sha256').update(`${bucket}:${id}`).digest('hex');
}

/**
 * Records one hit for `bucket`/`id` and returns true when the caller has gone
 * over `max` hits inside the current `windowMs` window. Stored in MongoDB so the
 * limit is shared by every server instance and survives restarts.
 */
export async function rateLimited(bucket: string, id: string, max: number, windowMs: number): Promise<boolean> {
  const db = await getDatabase();
  const col = db.collection('rate_limits');
  indexesReady ??= Promise.all([
    col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    col.createIndex({ key: 1 }, { unique: true }),
  ]).catch((error) => {
    indexesReady = undefined;
    throw error;
  });
  await indexesReady;

  const key = limitKey(bucket, id);
  const now = new Date();
  const update = [{
    $set: {
      key,
      attempts: { $cond: [{ $gt: ['$expiresAt', now] }, { $add: ['$attempts', 1] }, 1] },
      expiresAt: { $cond: [{ $gt: ['$expiresAt', now] }, '$expiresAt', new Date(now.getTime() + windowMs)] },
    },
  }];
  const run = () => col.findOneAndUpdate({ key }, update, { upsert: true, returnDocument: 'after' });
  let doc;
  try {
    doc = await run();
  } catch (error) {
    // Two first hits at the same moment can race on the unique index; retry once.
    if ((error as { code?: number }).code !== 11000) throw error;
    doc = await run();
  }
  return Number(doc?.attempts ?? 1) > max;
}

export async function clearRateLimit(bucket: string, id: string): Promise<void> {
  const db = await getDatabase();
  await db.collection('rate_limits').deleteOne({ key: limitKey(bucket, id) });
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
