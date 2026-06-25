import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { getRoom, updateRoom } from '@/lib/db/rooms';
import { roomSchema } from '@/lib/validation/schemas';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;
  const room = getRoom(id);
  if (!room) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (!room.isActive && session.role !== 'admin') return NextResponse.json({ error: 'not found' }, { status: 404 });

  return NextResponse.json(room);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id } = await params;
  const room = getRoom(id);
  if (!room) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = roomSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  updateRoom(id, parsed.data);
  return NextResponse.json({ ok: true });
}
