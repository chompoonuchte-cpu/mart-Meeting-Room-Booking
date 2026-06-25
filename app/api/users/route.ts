import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { listUsers, createUser, usernameTaken } from '@/lib/db/users';
import { createUserSchema } from '@/lib/validation/schemas';
import { hashPassword } from '@/lib/auth/password';
import crypto from 'crypto';

export async function GET() {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  return NextResponse.json(listUsers());
}

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const { username, displayName, password, role } = parsed.data;

  if (usernameTaken(username)) {
    return NextResponse.json({ error: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว' }, { status: 409 });
  }

  const id = `u_${crypto.randomBytes(4).toString('hex')}`;
  const passwordHash = hashPassword(password);
  const user = createUser({ id, username, displayName, passwordHash, role });

  return NextResponse.json(user, { status: 201 });
}
