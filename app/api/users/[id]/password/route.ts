import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { findById, setPassword } from '@/lib/db/users';
import { resetPasswordSchema } from '@/lib/validation/schemas';
import { hashPassword } from '@/lib/auth/password';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id } = await params;
  const user = findById(id);
  if (!user) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const passwordHash = hashPassword(parsed.data.password);
  setPassword(id, passwordHash);

  return NextResponse.json({ ok: true });
}
