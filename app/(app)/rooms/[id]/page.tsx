import { notFound } from 'next/navigation';
import { getRoom } from '@/lib/db/rooms';
import { PageHeader, Badge, Card } from '@/components/ui';
import { Gallery } from '@/components/room/Gallery';
import { BookingForm } from '@/components/booking/BookingForm';

export const dynamic = 'force-dynamic';

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = getRoom(id);
  if (!room || !room.isActive) notFound();

  return (
    <div>
      <PageHeader
        title={room.name}
        description={room.location || undefined}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h2 className="text-lg font-semibold text-fg mb-3">แกลเลอรี</h2>
            <Gallery images={room.images} />
          </Card>
          <BookingForm roomId={room.id} roomName={room.name} />
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="text-lg font-semibold text-fg mb-3">ข้อมูลห้อง</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-fg-muted">ความจุ</dt>
                <dd className="font-medium">{room.capacity} คน</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">ที่ตั้ง</dt>
                <dd className="font-medium">{room.location || '-'}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-fg mb-3">สิ่งอำนวยความสะดวก</h2>
            <div className="flex flex-wrap gap-2">
              {room.amenities.length > 0 ? (
                room.amenities.map((a) => <Badge key={a}>{a}</Badge>)
              ) : (
                <p className="text-sm text-fg-muted">ไม่มี</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
