import { cookies } from 'next/headers';
import crypto from 'crypto';
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_DAYS } from '@/lib/constants';
import type { SessionPayload } from '@/lib/types';

const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-in-production';

function sign(payload: string): string {
  const hmac = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${Buffer.from(payload).toString('base64url')}.${hmac}`;
}

function verify(token: string): string | null {
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const payload = Buffer.from(encoded, 'base64url').toString();
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (sig !== expected) return null;
  return payload;
}

export async function setSession(payload: SessionPayload): Promise<void> {
  const json = JSON.stringify(payload);
  const token = sign(json);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_DAYS * 24 * 60 * 60,
    path: '/',
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const json = verify(token);
  if (!json) return null;
  try {
    return JSON.parse(json) as SessionPayload;
  } catch {
    return null;
  }
}
