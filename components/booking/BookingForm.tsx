'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import type { Booking } from '@/lib/types';
import {
  SLOT_MINUTES,
  OPEN_HOUR,
  CLOSE_HOUR,
  TZ_OFFSET,
} from '@/lib/constants';

interface BookingFormProps {
  roomId: string;
  roomName: string;
}

function generateSlots(): string[] {
  const slots: string[] = [];
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return slots;
}

function todayLocal(): string {
  const now = new Date();
  const local = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

export function BookingForm({ roomId, roomName }: BookingFormProps) {
  const router = useRouter();
  const allSlots = generateSlots();
  const [date, setDate] = useState(todayLocal());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());

  const loadBookings = useCallback(async () => {
    const res = await fetch(`/api/bookings?roomId=${roomId}&date=${date}`);
    if (res.ok) {
      const bookings: Booking[] = await res.json();
      const taken = new Set<string>();
      for (const b of bookings) {
        const start = b.startAt.slice(11, 16);
        const end = b.endAt.slice(11, 16);
        for (const s of allSlots) {
          if (s >= start && s < end) taken.add(s);
        }
      }
      setBookedSlots(taken);
    }
  }, [roomId, date, allSlots]);

  useEffect(() => { loadBookings(); }, [date, loadBookings]);

  const availableStartSlots = allSlots.filter((s) => !bookedSlots.has(s));
  const availableEndSlots = startTime
    ? allSlots
        .filter((s) => s > startTime)
        .concat([`${String(CLOSE_HOUR).padStart(2, '0')}:00`])
    : [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const startAt = `${date}T${startTime}:00${TZ_OFFSET}`;
      const endAt = `${date}T${endTime}:00${TZ_OFFSET}`;
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, title, date, startAt, endAt }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'เกิดข้อผิดพลาด');
        if (res.status === 409) await loadBookings();
        return;
      }
      setSuccess('จองสำเร็จ!');
      setTitle('');
      setStartTime('');
      setEndTime('');
      await loadBookings();
      router.refresh();
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold text-fg mb-4">จองห้อง {roomName}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert tone="danger">{error}</Alert>}
        {success && <Alert tone="success">{success}</Alert>}

        <Field label="วันที่" htmlFor="date">
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setStartTime(''); setEndTime(''); }}
            min={todayLocal()}
          />
        </Field>

        <Field label="เวลาเริ่ม" htmlFor="startTime">
          <Select id="startTime" value={startTime} onChange={(e) => { setStartTime(e.target.value); setEndTime(''); }}>
            <option value="">เลือกเวลาเริ่ม</option>
            {availableStartSlots.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </Field>

        <Field label="เวลาสิ้นสุด" htmlFor="endTime">
          <Select id="endTime" value={endTime} onChange={(e) => setEndTime(e.target.value)} disabled={!startTime}>
            <option value="">เลือกเวลาสิ้นสุด</option>
            {availableEndSlots.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </Field>

        <Field label="หัวข้อการประชุม" htmlFor="title">
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="เช่น ประชุมทีม, สัมมนา"
          />
        </Field>

        <Button type="submit" disabled={loading || !startTime || !endTime || !title} className="w-full">
          {loading ? 'กำลังจอง...' : 'ยืนยันการจอง'}
        </Button>
      </form>
    </Card>
  );
}
