import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { getBooking, deleteBooking } from '@/lib/db/bookings';
import { todayISODate } from '@/lib/booking/slots';
import { TZ_OFFSET } from '@/lib/constants';

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;
  const booking = getBooking(id);
  if (!booking) return NextResponse.json({ error: 'not found' }, { status: 404 });

  if (booking.userId !== session.userId && session.role !== 'admin') {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  // Check if booking already started
  const now = new Date();
  const bangkokNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const startTime = new Date(booking.startAt);
  if (startTime <= bangkokNow) {
    return NextResponse.json({ error: 'ไม่สามารถยกเลิกการจองที่เริ่มแล้ว' }, { status: 400 });
  }

  deleteBooking(id);
  return NextResponse.json({ ok: true });
}
