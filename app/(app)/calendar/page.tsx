import { PageHeader } from '@/components/ui';
import { CalendarView } from '@/components/calendar/CalendarView';
import { listRooms } from '@/lib/db/rooms';
import { requirePageUser } from '@/lib/auth/guard';

export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const session = await requirePageUser();
  const rooms = listRooms(false);

  return (
    <div>
      <PageHeader title="ปฏิทิน" description="ตารางการจองทุกห้องประชุม" />
      <CalendarView rooms={rooms} currentUserId={session.userId} />
    </div>
  );
}
