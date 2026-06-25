import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { listRooms, createRoom } from '@/lib/db/rooms';
import { roomSchema } from '@/lib/validation/schemas';
import crypto from 'crypto';

export async function GET() {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const includeInactive = session.role === 'admin';
  const rooms = listRooms(includeInactive);
  return NextResponse.json(rooms);
}

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const id = `r_${crypto.randomBytes(4).toString('hex')}`;
  const room = createRoom({ id, ...parsed.data });
  return NextResponse.json(room, { status: 201 });
}
