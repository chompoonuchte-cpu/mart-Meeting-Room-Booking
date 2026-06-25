import Link from 'next/link';
import { Badge, Card } from '@/components/ui';
import type { Room } from '@/lib/types';

export function RoomCard({ room }: { room: Room }) {
  return (
    <Link href={`/rooms/${room.id}`}>
      <Card padding={false} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
        {room.coverImage ? (
          <img
            src={room.coverImage}
            alt={room.name}
            className="w-full h-48 object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-48 bg-surface flex items-center justify-center text-fg-subtle">
            ไม่มีภาพ
          </div>
        )}
        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-fg">{room.name}</h3>
          <p className="text-sm text-fg-muted">{room.location || 'ไม่ระบุที่ตั้ง'}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge tone="brand">{room.capacity} คน</Badge>
            {room.amenities.slice(0, 3).map((a) => (
              <Badge key={a}>{a}</Badge>
            ))}
            {room.amenities.length > 3 && (
              <Badge>+{room.amenities.length - 3}</Badge>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
