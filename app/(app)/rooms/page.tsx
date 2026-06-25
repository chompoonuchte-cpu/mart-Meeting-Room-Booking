import { PageHeader } from '@/components/ui';
import { RoomCard } from '@/components/room/RoomCard';
import { listRooms } from '@/lib/db/rooms';

export const dynamic = 'force-dynamic';

export default function RoomsPage() {
  const rooms = listRooms(false);

  return (
    <div>
      <PageHeader title="ห้องประชุม" description="เลือกห้องเพื่อดูรายละเอียดและจอง" />
      {rooms.length === 0 ? (
        <p className="text-fg-muted">ยังไม่มีห้องประชุม</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </div>
  );
}
