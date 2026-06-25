import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { createBookingTx, ConflictError, listByRoomDate, listByDate, listByUser } from '@/lib/db/bookings';
import { getRoom } from '@/lib/db/rooms';
import { createBookingSchema } from '@/lib/validation/schemas';
import { validateBookingTime, toISO } from '@/lib/booking/slots';
import crypto from 'crypto';

export async function GET(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get('roomId');
  const date = searchParams.get('date');
  const mine = searchParams.get('mine');

  if (mine === '1') {
    return NextResponse.json(listByUser(session.userId));
  }
  if (date) {
    if (roomId) return NextResponse.json(listByRoomDate(roomId, date));
    return NextResponse.json(listByDate(date));
  }
  return NextResponse.json([]);
}

export async function POST(req: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { roomId, title, date, startAt, endAt } = parsed.data;

  const room = getRoom(roomId);
  if (!room || !room.isActive) {
    return NextResponse.json({ error: 'ห้องไม่พบหรือถูกปิดใช้งาน' }, { status: 404 });
  }

  const startISO = startAt.includes('T') ? startAt : toISO(date, startAt);
  const endISO = endAt.includes('T') ? endAt : toISO(date, endAt);

  const timeError = validateBookingTime(date, startISO, endISO);
  if (timeError) return NextResponse.json({ error: timeError.error }, { status: 400 });

  const id = `b_${crypto.randomBytes(4).toString('hex')}`;

  try {
    createBookingTx({ id, roomId, userId: session.userId, title, date, startAt: startISO, endAt: endISO });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: 'ช่วงเวลานี้ถูกจองแล้ว' }, { status: 409 });
    }
    throw err;
  }
}
