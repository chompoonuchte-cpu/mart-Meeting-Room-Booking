import {
  SLOT_MINUTES,
  OPEN_HOUR,
  CLOSE_HOUR,
  BOOKING_WINDOW_DAYS,
  MIN_DURATION_MINUTES,
  MAX_DURATION_MINUTES,
  TZ_OFFSET,
} from '@/lib/constants';

export function slotTimes(): string[] {
  const slots: string[] = [];
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return slots;
}

export function toISO(date: string, time: string): string {
  return `${date}T${time}:00${TZ_OFFSET}`;
}

export function timeOf(iso: string): string {
  return iso.slice(11, 16);
}

export function todayISODate(): string {
  const now = new Date();
  const offset = 7 * 60;
  const local = new Date(now.getTime() + offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

export function maxBookingDate(): string {
  const now = new Date();
  const offset = 7 * 60;
  const local = new Date(now.getTime() + offset * 60 * 1000);
  local.setDate(local.getDate() + BOOKING_WINDOW_DAYS);
  return local.toISOString().slice(0, 10);
}

export interface BookingTimeError {
  error: string;
}

export function validateBookingTime(
  date: string,
  startAt: string,
  endAt: string
): BookingTimeError | null {
  const today = todayISODate();
  const maxDate = maxBookingDate();

  if (date < today) return { error: 'ไม่สามารถจองวันที่ผ่านมาแล้ว' };
  if (date > maxDate) return { error: `จองล่วงหน้าได้สูงสุด ${BOOKING_WINDOW_DAYS} วัน` };

  const startTime = timeOf(startAt);
  const endTime = timeOf(endAt);
  const startHour = parseInt(startTime.slice(0, 2));
  const endHour = parseInt(endTime.slice(0, 2));
  const endMin = parseInt(endTime.slice(3, 5));

  if (startHour < OPEN_HOUR) return { error: `เวลาเริ่มต้นต้องไม่ก่อน ${OPEN_HOUR}:00` };
  if (endHour > CLOSE_HOUR || (endHour === CLOSE_HOUR && endMin > 0)) {
    return { error: `เวลาสิ้นสุดต้องไม่เกิน ${CLOSE_HOUR}:00` };
  }

  if (startAt >= endAt) return { error: 'เวลาเริ่มต้นต้องน้อยกว่าเวลาสิ้นสุด' };

  const startDate = new Date(startAt);
  const endDate = new Date(endAt);
  const durationMin = (endDate.getTime() - startDate.getTime()) / 60000;

  if (durationMin < MIN_DURATION_MINUTES) return { error: `ระยะเวลาขั้นต่ำ ${MIN_DURATION_MINUTES} นาที` };
  if (durationMin > MAX_DURATION_MINUTES) return { error: `ระยะเวลาสูงสุด ${MAX_DURATION_MINUTES / 60} ชั่วโมง` };

  return null;
}
