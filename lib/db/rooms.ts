import { db } from './connection';
import type { Room, RoomImage } from '@/lib/types';

interface RoomDbRow {
  id: string;
  name: string;
  capacity: number;
  location: string | null;
  amenities: string;
  cover_image: string | null;
  is_active: number;
  created_at: string;
}

interface ImageDbRow {
  id: string;
  room_id: string;
  path: string;
  sort_order: number;
}

function mapRoom(row: RoomDbRow): Room {
  return {
    id: row.id,
    name: row.name,
    capacity: row.capacity,
    location: row.location,
    amenities: JSON.parse(row.amenities) as string[],
    coverImage: row.cover_image,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}

function mapImage(row: ImageDbRow): RoomImage {
  return {
    id: row.id,
    roomId: row.room_id,
    path: row.path,
    sortOrder: row.sort_order,
  };
}

export function listRooms(includeInactive = false): Room[] {
  const sql = includeInactive
    ? 'SELECT * FROM rooms ORDER BY name'
    : 'SELECT * FROM rooms WHERE is_active = 1 ORDER BY name';
  return (db.prepare(sql).all() as RoomDbRow[]).map(mapRoom);
}

export function getRoom(id: string): (Room & { images: RoomImage[] }) | null {
  const row = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id) as RoomDbRow | undefined;
  if (!row) return null;
  const images = (db.prepare('SELECT * FROM room_images WHERE room_id = ? ORDER BY sort_order').all(id) as ImageDbRow[]).map(mapImage);
  return { ...mapRoom(row), images };
}

export function createRoom(data: {
  id: string;
  name: string;
  capacity: number;
  location?: string;
  amenities?: string[];
}): Room {
  db.prepare(
    `INSERT INTO rooms (id, name, capacity, location, amenities)
     VALUES (@id, @name, @capacity, @location, @amenities)`
  ).run({
    id: data.id,
    name: data.name,
    capacity: data.capacity,
    location: data.location ?? null,
    amenities: JSON.stringify(data.amenities ?? []),
  });
  return getRoom(data.id)!;
}

export function updateRoom(id: string, data: {
  name?: string;
  capacity?: number;
  location?: string;
  amenities?: string[];
  isActive?: boolean;
}): void {
  const sets: string[] = [];
  const params: Record<string, unknown> = { id };
  if (data.name !== undefined) { sets.push('name = @name'); params.name = data.name; }
  if (data.capacity !== undefined) { sets.push('capacity = @capacity'); params.capacity = data.capacity; }
  if (data.location !== undefined) { sets.push('location = @location'); params.location = data.location; }
  if (data.amenities !== undefined) { sets.push('amenities = @amenities'); params.amenities = JSON.stringify(data.amenities); }
  if (data.isActive !== undefined) { sets.push('is_active = @isActive'); params.isActive = data.isActive ? 1 : 0; }
  if (sets.length === 0) return;
  db.prepare(`UPDATE rooms SET ${sets.join(', ')} WHERE id = @id`).run(params);
}

export function addImage(data: { id: string; roomId: string; path: string; sortOrder: number }): void {
  db.prepare(
    'INSERT INTO room_images (id, room_id, path, sort_order) VALUES (@id, @roomId, @path, @sortOrder)'
  ).run({ id: data.id, roomId: data.roomId, path: data.path, sortOrder: data.sortOrder });
}

export function getImage(imageId: string): RoomImage | null {
  const row = db.prepare('SELECT * FROM room_images WHERE id = ?').get(imageId) as ImageDbRow | undefined;
  return row ? mapImage(row) : null;
}

export function deleteImage(imageId: string): void {
  db.prepare('DELETE FROM room_images WHERE id = ?').run(imageId);
}

export function setCover(roomId: string, path: string | null): void {
  db.prepare('UPDATE rooms SET cover_image = ? WHERE id = ?').run(path, roomId);
}

export function getRoomImages(roomId: string): RoomImage[] {
  return (db.prepare('SELECT * FROM room_images WHERE room_id = ? ORDER BY sort_order').all(roomId) as ImageDbRow[]).map(mapImage);
}
