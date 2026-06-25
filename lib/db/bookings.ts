import { db } from './connection';
import type { Booking, BookingWithMeta } from '@/lib/types';

export class ConflictError extends Error {
  constructor() {
    super('Booking conflict: time slot already taken');
    this.name = 'ConflictError';
  }
}

interface BookingDbRow {
  id: string;
  room_id: string;
  user_id: string;
  title: string;
  date: string;
  start_at: string;
  end_at: string;
  created_at: string;
}

interface BookingWithMetaDbRow extends BookingDbRow {
  user_name: string;
  room_name: string;
}

function mapBooking(row: BookingDbRow): Booking {
  return {
    id: row.id,
    roomId: row.room_id,
    userId: row.user_id,
    title: row.title,
    date: row.date,
    startAt: row.start_at,
    endAt: row.end_at,
    createdAt: row.created_at,
  };
}

function mapBookingWithMeta(row: BookingWithMetaDbRow): BookingWithMeta {
  return {
    ...mapBooking(row),
    userName: row.user_name,
    roomName: row.room_name,
  };
}

export const createBookingTx = db.transaction((b: {
  id: string;
  roomId: string;
  userId: string;
  title: string;
  date: string;
  startAt: string;
  endAt: string;
}) => {
  const conflict = db.prepare(
    `SELECT COUNT(*) AS n FROM bookings
     WHERE room_id = @roomId AND start_at < @endAt AND @startAt < end_at`
  ).get({ roomId: b.roomId, endAt: b.endAt, startAt: b.startAt }) as { n: number };

  if (conflict.n > 0) throw new ConflictError();

  db.prepare(
    `INSERT INTO bookings (id, room_id, user_id, title, date, start_at, end_at)
     VALUES (@id, @roomId, @userId, @title, @date, @startAt, @endAt)`
  ).run(b);

  return { ...b };
});

export function listByRoomDate(roomId: string, date: string): Booking[] {
  const rows = db.prepare(
    'SELECT * FROM bookings WHERE room_id = ? AND date = ? ORDER BY start_at'
  ).all(roomId, date) as BookingDbRow[];
  return rows.map(mapBooking);
}

export function listByDate(date: string): BookingWithMeta[] {
  const rows = db.prepare(
    `SELECT b.*, u.display_name AS user_name, r.name AS room_name
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN rooms r ON b.room_id = r.id
     WHERE b.date = ?
     ORDER BY r.name, b.start_at`
  ).all(date) as BookingWithMetaDbRow[];
  return rows.map(mapBookingWithMeta);
}

export function listByUser(userId: string): BookingWithMeta[] {
  const rows = db.prepare(
    `SELECT b.*, u.display_name AS user_name, r.name AS room_name
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN rooms r ON b.room_id = r.id
     WHERE b.user_id = ?
     ORDER BY b.date DESC, b.start_at DESC`
  ).all(userId) as BookingWithMetaDbRow[];
  return rows.map(mapBookingWithMeta);
}

export function getBooking(id: string): BookingWithMeta | null {
  const row = db.prepare(
    `SELECT b.*, u.display_name AS user_name, r.name AS room_name
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN rooms r ON b.room_id = r.id
     WHERE b.id = ?`
  ).get(id) as BookingWithMetaDbRow | undefined;
  return row ? mapBookingWithMeta(row) : null;
}

export function deleteBooking(id: string): void {
  db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
}
