'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { OPEN_HOUR, CLOSE_HOUR } from '@/lib/constants';
import type { BookingWithMeta, Room } from '@/lib/types';

interface CalendarViewProps {
  rooms: Room[];
  currentUserId: string;
}

function todayLocal(): string {
  const now = new Date();
  const local = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

const hours = Array.from({ length: CLOSE_HOUR - OPEN_HOUR }, (_, i) => OPEN_HOUR + i);
const totalMinutes = (CLOSE_HOUR - OPEN_HOUR) * 60;

function timeToPercent(iso: string): number {
  const time = iso.slice(11, 16);
  const [h, m] = time.split(':').map(Number);
  const minutes = (h - OPEN_HOUR) * 60 + m;
  return (minutes / totalMinutes) * 100;
}

export function CalendarView({ rooms, currentUserId }: CalendarViewProps) {
  const [date, setDate] = useState(todayLocal());
  const [bookings, setBookings] = useState<BookingWithMeta[]>([]);

  useEffect(() => {
    fetch(`/api/bookings?date=${date}`)
      .then((r) => r.json())
      .then(setBookings)
      .catch(() => {});
  }, [date]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-auto"
        />
      </div>

      <Card padding={false} className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Time header */}
          <div className="flex border-b border-border">
            <div className="w-36 shrink-0 px-3 py-2 text-xs font-medium text-fg-muted border-r border-border">
              ห้อง
            </div>
            <div className="flex-1 relative h-8">
              {hours.map((h) => (
                <div
                  key={h}
                  className="absolute top-0 h-full border-l border-border flex items-center"
                  style={{ left: `${((h - OPEN_HOUR) / (CLOSE_HOUR - OPEN_HOUR)) * 100}%` }}
                >
                  <span className="text-xs text-fg-subtle px-1">{`${String(h).padStart(2, '0')}:00`}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Room rows */}
          {rooms.map((room) => {
            const roomBookings = bookings.filter((b) => b.roomId === room.id);
            return (
              <div key={room.id} className="flex border-b border-border last:border-b-0">
                <div className="w-36 shrink-0 px-3 py-3 text-sm font-medium text-fg border-r border-border truncate">
                  {room.name}
                </div>
                <div className="flex-1 relative h-12">
                  {roomBookings.map((b) => {
                    const left = timeToPercent(b.startAt);
                    const right = timeToPercent(b.endAt);
                    const isMine = b.userId === currentUserId;
                    return (
                      <div
                        key={b.id}
                        className={`absolute top-1 bottom-1 rounded text-xs px-1.5 flex items-center overflow-hidden cursor-default
                          ${isMine ? 'bg-brand text-brand-fg' : 'bg-surface text-fg-muted border border-border'}`}
                        style={{ left: `${left}%`, width: `${right - left}%` }}
                        title={`${b.title} — ${b.userName} (${b.startAt.slice(11, 16)}–${b.endAt.slice(11, 16)})`}
                      >
                        <span className="truncate">{b.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
