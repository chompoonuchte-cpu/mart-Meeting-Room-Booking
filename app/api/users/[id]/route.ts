import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { findById, updateUser, deleteUser, countActiveAdmins, userHasBookings } from '@/lib/db/users';
import { updateUserSchema } from '@/lib/validation/schemas';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id } = await params;
  const user = findById(id);
  if (!user) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const data = parsed.data;

  // Safety: prevent removing last active admin
  if (user.role === 'admin' && user.isActive) {
    const willLoseAdmin =
      (data.role === 'user') || (data.isActive === false);
    if (willLoseAdmin && countActiveAdmins() <= 1) {
      return NextResponse.json({ error: 'ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 คน' }, { status: 400 });
    }
  }

  updateUser(id, data);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id } = await params;

  if (id === session.userId) {
    return NextResponse.json({ error: 'ไม่สามารถลบบัญชีตัวเองได้' }, { status: 400 });
  }

  const user = findById(id);
  if (!user) return NextResponse.json({ error: 'not found' }, { status: 404 });

  if (user.role === 'admin' && user.isActive && countActiveAdmins() <= 1) {
    return NextResponse.json({ error: 'ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 คน' }, { status: 400 });
  }

  if (userHasBookings(id)) {
    return NextResponse.json({ error: 'ไม่สามารถลบผู้ใช้ที่มีประวัติการจอง (ใช้ปิดบัญชีแทน)' }, { status: 400 });
  }

  deleteUser(id);
  return NextResponse.json({ ok: true });
}
