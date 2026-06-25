'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Input, Field, Select } from '@/components/ui/Input';
import { ImageManager } from '@/components/room/ImageManager';
import { AMENITY_OPTIONS } from '@/lib/constants';
import type { Room, RoomImage } from '@/lib/types';

interface AdminRoomsProps {
  initialRooms: (Room & { images: RoomImage[] })[];
}

export function AdminRooms({ initialRooms }: AdminRoomsProps) {
  const router = useRouter();
  const [rooms, setRooms] = useState(initialRooms);
  const [editRoom, setEditRoom] = useState<(Room & { images: RoomImage[] }) | null>(null);
  const [imageRoom, setImageRoom] = useState<(Room & { images: RoomImage[] }) | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [location, setLocation] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);

  function openEdit(room: Room & { images: RoomImage[] }) {
    setEditRoom(room);
    setName(room.name);
    setCapacity(String(room.capacity));
    setLocation(room.location || '');
    setAmenities(room.amenities);
    setError('');
  }

  function openCreate() {
    setShowCreate(true);
    setName('');
    setCapacity('');
    setLocation('');
    setAmenities([]);
    setError('');
  }

  async function handleCreate() {
    setError('');
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, capacity: parseInt(capacity), location: location || undefined, amenities }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setShowCreate(false);
    router.refresh();
    const updated = await fetch('/api/rooms').then(r => r.json());
    setRooms(updated);
  }

  async function handleUpdate() {
    if (!editRoom) return;
    setError('');
    const res = await fetch(`/api/rooms/${editRoom.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, capacity: parseInt(capacity), location: location || undefined, amenities }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setEditRoom(null);
    router.refresh();
    const updated = await fetch('/api/rooms').then(r => r.json());
    setRooms(updated);
  }

  async function toggleActive(room: Room) {
    await fetch(`/api/rooms/${room.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !room.isActive }),
    });
    router.refresh();
    const updated = await fetch('/api/rooms').then(r => r.json());
    setRooms(updated);
  }

  function toggleAmenity(a: string) {
    setAmenities(amenities.includes(a) ? amenities.filter(x => x !== a) : [...amenities, a]);
  }

  const formContent = (
    <div className="space-y-4">
      {error && <Alert tone="danger">{error}</Alert>}
      <Field label="ชื่อห้อง" htmlFor="room-name">
        <Input id="room-name" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="ความจุ (คน)" htmlFor="room-cap">
        <Input id="room-cap" type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
      </Field>
      <Field label="ที่ตั้ง" htmlFor="room-loc">
        <Input id="room-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
      </Field>
      <div>
        <p className="text-sm font-medium text-fg mb-2">สิ่งอำนวยความสะดวก</p>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => toggleAmenity(a)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors
                ${amenities.includes(a)
                  ? 'bg-brand text-brand-fg border-brand'
                  : 'bg-surface text-fg-muted border-border hover:border-brand'}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>เพิ่มห้อง</Button>
      </div>

      {rooms.map((room) => (
        <Card key={room.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-fg">{room.name}</h3>
              <Badge tone={room.isActive ? 'success' : 'danger'}>
                {room.isActive ? 'เปิด' : 'ปิด'}
              </Badge>
            </div>
            <p className="text-sm text-fg-muted">{room.location || '-'} · {room.capacity} คน</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setImageRoom(room)}>ภาพ</Button>
            <Button size="sm" variant="secondary" onClick={() => openEdit(room)}>แก้ไข</Button>
            <Button size="sm" variant={room.isActive ? 'danger' : 'primary'} onClick={() => toggleActive(room)}>
              {room.isActive ? 'ปิด' : 'เปิด'}
            </Button>
          </div>
        </Card>
      ))}

      {showCreate && (
        <Modal open onClose={() => setShowCreate(false)} title="เพิ่มห้องใหม่">
          {formContent}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>ยกเลิก</Button>
            <Button onClick={handleCreate} disabled={!name || !capacity}>บันทึก</Button>
          </div>
        </Modal>
      )}

      {editRoom && (
        <Modal open onClose={() => setEditRoom(null)} title="แก้ไขห้อง">
          {formContent}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditRoom(null)}>ยกเลิก</Button>
            <Button onClick={handleUpdate} disabled={!name || !capacity}>บันทึก</Button>
          </div>
        </Modal>
      )}

      {imageRoom && (
        <ImageManager
          roomId={imageRoom.id}
          images={imageRoom.images || []}
          coverImage={imageRoom.coverImage}
          onClose={() => { setImageRoom(null); router.refresh(); fetch('/api/rooms').then(r => r.json()).then(setRooms); }}
        />
      )}
    </div>
  );
}
