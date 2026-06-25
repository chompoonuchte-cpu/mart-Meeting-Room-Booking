'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import type { BookingWithMeta } from '@/lib/types';

function nowBangkok(): Date {
  return new Date(Date.now() + 7 * 60 * 60 * 1000);
}

export function MyBookingsList() {
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingWithMeta[]>([]);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/bookings?mine=1')
      .then((r) => r.json())
      .then(setBookings)
      .catch(() => {});
  }, []);

  const now = nowBangkok();
  const upcoming = bookings.filter((b) => new Date(b.startAt) > now);
  const past = bookings.filter((b) => new Date(b.startAt) <= now);

  async function handleCancel(id: string) {
    if (!confirm('ยืนยันยกเลิกการจอง?')) return;
    setCancelling(id);
    setError('');
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'ไม่สามารถยกเลิกได้');
        return;
      }
      setBookings(bookings.filter((b) => b.id !== id));
      router.refresh();
    } catch {
      setError('เกิดข้อผิดพลาด');
    } finally {
      setCancelling(null);
    }
  }

  function BookingItem({ booking, canCancel }: { booking: BookingWithMeta; canCancel: boolean }) {
    return (
      <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-fg">{booking.title}</p>
          <p className="text-xs text-fg-muted">
            {booking.roomName} · {booking.date} · {booking.startAt.slice(11, 16)}–{booking.endAt.slice(11, 16)}
          </p>
        </div>
        {canCancel ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleCancel(booking.id)}
            disabled={cancelling === booking.id}
          >
            {cancelling === booking.id ? '...' : 'ยกเลิก'}
          </Button>
        ) : (
          <Badge tone="default">ผ่านแล้ว</Badge>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <h2 className="text-lg font-semibold text-fg mb-3">กำลังจะถึง</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-fg-muted">ไม่มีการจองที่กำลังจะถึง</p>
        ) : (
          upcoming.map((b) => <BookingItem key={b.id} booking={b} canCancel />)
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-fg mb-3">ผ่านมาแล้ว</h2>
        {past.length === 0 ? (
          <p className="text-sm text-fg-muted">ยังไม่มีประวัติ</p>
        ) : (
          past.map((b) => <BookingItem key={b.id} booking={b} canCancel={false} />)
        )}
      </Card>
    </div>
  );
}
