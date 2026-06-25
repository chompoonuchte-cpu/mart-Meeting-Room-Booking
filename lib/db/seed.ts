import { getDb } from './connection';
import { hashSync } from 'bcryptjs';
import fs from 'fs';
import path from 'path';

function seed() {
  const db = getDb();

  // Clear existing data
  db.exec('DELETE FROM bookings');
  db.exec('DELETE FROM room_images');
  db.exec('DELETE FROM rooms');
  db.exec('DELETE FROM users');

  // Users
  const hash = hashSync('password123', 10);
  db.prepare(
    `INSERT INTO users (id, username, display_name, password_hash, role)
     VALUES (@id, @username, @displayName, @passwordHash, @role)`
  ).run({ id: 'u_admin001', username: 'jira', displayName: 'Jira (Admin)', passwordHash: hash, role: 'admin' });
  db.prepare(
    `INSERT INTO users (id, username, display_name, password_hash, role)
     VALUES (@id, @username, @displayName, @passwordHash, @role)`
  ).run({ id: 'u_staff001', username: 'staff', displayName: 'Staff User', passwordHash: hash, role: 'user' });

  // Rooms
  const rooms = [
    { id: 'r_001', name: 'ห้องประชุมสภาคณะ', capacity: 30, location: 'อาคาร A ชั้น 3', amenities: ['projector', 'tv', 'sound_system', 'wifi'] },
    { id: 'r_002', name: 'Auditorium', capacity: 100, location: 'อาคาร B ชั้น 1', amenities: ['projector', 'sound_system', 'wifi', 'video_conference'] },
    { id: 'r_003', name: 'ห้องกลุ่มย่อย A', capacity: 8, location: 'อาคาร A ชั้น 2', amenities: ['whiteboard', 'tv', 'wifi'] },
    { id: 'r_004', name: 'Workshop Room', capacity: 20, location: 'อาคาร C ชั้น 1', amenities: ['projector', 'whiteboard', 'wifi'] },
  ];

  for (const r of rooms) {
    db.prepare(
      `INSERT INTO rooms (id, name, capacity, location, amenities)
       VALUES (@id, @name, @capacity, @location, @amenities)`
    ).run({ ...r, amenities: JSON.stringify(r.amenities) });

    // Create placeholder SVG images for each room
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'rooms', r.id);
    fs.mkdirSync(uploadDir, { recursive: true });

    const colors = ['#ea580c', '#2563eb', '#16a34a'];
    for (let i = 0; i < 3; i++) {
      const filename = `${String(i + 1).padStart(2, '0')}.svg`;
      const svgPath = path.join(uploadDir, filename);
      const publicPath = `/uploads/rooms/${r.id}/${filename}`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <rect width="800" height="450" fill="${colors[i]}20"/>
  <rect x="20" y="20" width="760" height="410" rx="16" fill="white" stroke="${colors[i]}" stroke-width="2"/>
  <text x="400" y="200" text-anchor="middle" font-family="sans-serif" font-size="28" fill="${colors[i]}">${r.name}</text>
  <text x="400" y="250" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#666">Photo ${i + 1}</text>
</svg>`;
      fs.writeFileSync(svgPath, svg);

      const imgId = `img_${r.id.slice(2)}_${String(i + 1).padStart(2, '0')}`;
      db.prepare(
        'INSERT INTO room_images (id, room_id, path, sort_order) VALUES (?, ?, ?, ?)'
      ).run(imgId, r.id, publicPath, i);

      if (i === 0) {
        db.prepare('UPDATE rooms SET cover_image = ? WHERE id = ?').run(publicPath, r.id);
      }
    }
  }

  console.log('✅ Seed complete — 2 users, 4 rooms, 12 images');
}

// Run migration first
import('./migrate').then(() => seed());
