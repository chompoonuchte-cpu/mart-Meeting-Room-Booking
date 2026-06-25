'use client';

import { useState } from 'react';
import type { RoomImage } from '@/lib/types';

export function Gallery({ images }: { images: RoomImage[] }) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (images.length === 0) {
    return <p className="text-fg-muted text-sm">ยังไม่มีภาพ</p>;
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {images.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setLightboxIdx(i)}
            className="aspect-video rounded-lg overflow-hidden bg-surface hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <img src={img.path} alt={`ภาพที่ ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            className="absolute top-4 right-4 text-white text-2xl hover:opacity-80"
            onClick={() => setLightboxIdx(null)}
            aria-label="ปิด"
          >
            ✕
          </button>

          {lightboxIdx > 0 && (
            <button
              className="absolute left-4 text-white text-3xl hover:opacity-80"
              onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx - 1); }}
              aria-label="ภาพก่อนหน้า"
            >
              ‹
            </button>
          )}

          <img
            src={images[lightboxIdx].path}
            alt={`ภาพที่ ${lightboxIdx + 1}`}
            className="max-w-[90vw] max-h-[85vh] rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />

          {lightboxIdx < images.length - 1 && (
            <button
              className="absolute right-4 text-white text-3xl hover:opacity-80"
              onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx + 1); }}
              aria-label="ภาพถัดไป"
            >
              ›
            </button>
          )}
        </div>
      )}
    </>
  );
}
