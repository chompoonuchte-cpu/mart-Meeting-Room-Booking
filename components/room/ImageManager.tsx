'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import type { RoomImage } from '@/lib/types';

interface ImageManagerProps {
  roomId: string;
  images: RoomImage[];
  coverImage: string | null;
  onClose: () => void;
}

export function ImageManager({ roomId, images: initialImages, coverImage: initialCover, onClose }: ImageManagerProps) {
  const router = useRouter();
  const [images, setImages] = useState(initialImages);
  const [cover, setCover] = useState(initialCover);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setSuccess('');

    const form = new FormData();
    form.append('file', file);

    try {
      const res = await fetch(`/api/rooms/${roomId}/images`, { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setImages([...images, { id: data.id, roomId, path: data.path, sortOrder: images.length }]);
      if (!cover) setCover(data.path);
      setSuccess('อัปโหลดสำเร็จ');
      router.refresh();
    } catch { setError('อัปโหลดล้มเหลว'); }
    finally { setUploading(false); e.target.value = ''; }
  }

  async function handleDelete(imgId: string, imgPath: string) {
    if (!confirm('ลบภาพนี้?')) return;
    setError('');
    const res = await fetch(`/api/rooms/${roomId}/images/${imgId}`, { method: 'DELETE' });
    if (!res.ok) { setError('ลบล้มเหลว'); return; }
    const remaining = images.filter((i) => i.id !== imgId);
    setImages(remaining);
    if (cover === imgPath) setCover(remaining.length > 0 ? remaining[0].path : null);
    router.refresh();
  }

  async function handleSetCover(imgId: string, imgPath: string) {
    const res = await fetch(`/api/rooms/${roomId}/images/${imgId}`, { method: 'PATCH' });
    if (res.ok) { setCover(imgPath); router.refresh(); }
  }

  return (
    <Modal open onClose={onClose} title="จัดการภาพ">
      {error && <Alert tone="danger" className="mb-3">{error}</Alert>}
      {success && <Alert tone="success" className="mb-3">{success}</Alert>}

      <div className="mb-4">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <Button variant="secondary" size="sm" disabled={uploading} onClick={() => document.getElementById('img-upload')?.click()}>
            {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดภาพ'}
          </Button>
          <input id="img-upload" type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      {images.length === 0 ? (
        <p className="text-sm text-fg-muted">ยังไม่มีภาพ</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {images.map((img) => (
            <div key={img.id} className="relative group">
              <img src={img.path} alt="" className="w-full aspect-video object-cover rounded-lg" />
              {cover === img.path && (
                <Badge tone="brand" className="absolute top-1 left-1">ปก</Badge>
              )}
              <div className="absolute bottom-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {cover !== img.path && (
                  <Button size="sm" variant="secondary" onClick={() => handleSetCover(img.id, img.path)}>
                    ตั้งปก
                  </Button>
                )}
                <Button size="sm" variant="danger" onClick={() => handleDelete(img.id, img.path)}>
                  ลบ
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
