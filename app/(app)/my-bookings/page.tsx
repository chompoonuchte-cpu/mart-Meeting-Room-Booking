import { PageHeader } from '@/components/ui';
import { MyBookingsList } from '@/components/booking/MyBookingsList';

export const dynamic = 'force-dynamic';

export default function MyBookingsPage() {
  return (
    <div>
      <PageHeader title="การจองของฉัน" description="ดูและจัดการการจองห้องประชุม" />
      <MyBookingsList />
    </div>
  );
}
