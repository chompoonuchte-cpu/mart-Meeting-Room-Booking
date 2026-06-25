import { PageHeader } from '@/components/ui';
import { AdminRooms } from './AdminRooms';
import { listRooms, getRoom } from '@/lib/db/rooms';

export const dynamic = 'force-dynamic';

export default function AdminRoomsPage() {
  const rooms = listRooms(true);
  const roomsWithImages = rooms.map((r) => {
    const full = getRoom(r.id);
    return { ...r, images: full?.images || [] };
  });

  return (
    <div>
      <PageHeader title="จัดการห้องประชุม" description="เพิ่ม แก้ไข และจัดการภาพห้อง" />
      <AdminRooms initialRooms={roomsWithImages} />
    </div>
  );
}
