import { redirect } from 'next/navigation';
import { getSessionPayload } from './session';
import { findById } from '@/lib/db/users';
import type { SessionPayload } from '@/lib/types';

export async function getVerifiedSession(): Promise<SessionPayload | null> {
  const payload = await getSessionPayload();
  if (!payload) return null;

  const user = findById(payload.userId);
  if (!user || !user.isActive) return null;

  return {
    userId: user.id,
    role: user.role,
    displayName: user.displayName,
  };
}

export async function requirePageUser(): Promise<SessionPayload> {
  const session = await getVerifiedSession();
  if (!session) redirect('/login');
  return session;
}

export async function requirePageAdmin(): Promise<SessionPayload> {
  const session = await getVerifiedSession();
  if (!session) redirect('/login');
  if (session.role !== 'admin') redirect('/rooms');
  return session;
}

export async function getApiSession(): Promise<SessionPayload | null> {
  return getVerifiedSession();
}
