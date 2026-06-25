import { NextResponse } from 'next/server';
import { getApiSession } from '@/lib/auth/guard';
import { getRoom, addImage, setCover, getRoomImages } from '@/lib/db/rooms';
import { MAX_IMAGE_SIZE_BYTES } from '@/lib/constants';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id: roomId } = await params;
  const room = getRoom(roomId);
  if (!room) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'ไม่มีไฟล์' }, { status: 400 });

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return NextResponse.json({ error: 'ไฟล์ใหญ่เกิน 5MB' }, { status: 400 });
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'ประเภทไฟล์ไม่รองรับ' }, { status: 400 });
  }

  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'rooms', roomId);
  fs.mkdirSync(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadDir, filename), buffer);

  const publicPath = `/uploads/rooms/${roomId}/${filename}`;
  const imgId = `img_${crypto.randomBytes(4).toString('hex')}`;
  const existingImages = getRoomImages(roomId);
  addImage({ id: imgId, roomId, path: publicPath, sortOrder: existingImages.length });

  if (!room.coverImage) {
    setCover(roomId, publicPath);
  }

  return NextResponse.json({ id: imgId, path: publicPath }, { status: 201 });
}
