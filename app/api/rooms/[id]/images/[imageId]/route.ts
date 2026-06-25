import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { getRoom, getImage, deleteImage, setCover, getRoomImages } from '@/lib/db/rooms';
import fs from 'fs';
import path from 'path';

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id: roomId, imageId } = await params;
  const room = getRoom(roomId);
  if (!room) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const image = getImage(imageId);
  if (!image || image.roomId !== roomId) return NextResponse.json({ error: 'not found' }, { status: 404 });

  // Delete file
  const filePath = path.join(process.cwd(), 'public', image.path);
  try { fs.unlinkSync(filePath); } catch { /* file may not exist */ }

  deleteImage(imageId);

  // If deleted image was cover, promote next
  if (room.coverImage === image.path) {
    const remaining = getRoomImages(roomId);
    setCover(roomId, remaining.length > 0 ? remaining[0].path : null);
  }

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id: roomId, imageId } = await params;
  const room = getRoom(roomId);
  if (!room) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const image = getImage(imageId);
  if (!image || image.roomId !== roomId) return NextResponse.json({ error: 'not found' }, { status: 404 });

  setCover(roomId, image.path);
  return NextResponse.json({ ok: true });
}
