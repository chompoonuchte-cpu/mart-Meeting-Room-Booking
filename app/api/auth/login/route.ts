import { NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validation/schemas';
import { findByUsername } from '@/lib/db/users';
import { verifyPassword } from '@/lib/auth/password';
import { setSession } from '@/lib/auth/session';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { username, password } = parsed.data;
  const user = findByUsername(username);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 });
  }

  if (!user.isActive) {
    return NextResponse.json({ error: 'บัญชีนี้ถูกปิดใช้งาน' }, { status: 403 });
  }

  await setSession({ userId: user.id, role: user.role, displayName: user.displayName });

  return NextResponse.json({ ok: true, role: user.role });
}
