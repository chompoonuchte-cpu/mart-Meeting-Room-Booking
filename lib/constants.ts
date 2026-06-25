export const TIMEZONE = 'Asia/Bangkok';
export const TZ_OFFSET = '+07:00';

export const SLOT_MINUTES = 30;
export const OPEN_HOUR = 8;
export const CLOSE_HOUR = 18;

export const BOOKING_WINDOW_DAYS = 30;
export const MIN_DURATION_MINUTES = 30;
export const MAX_DURATION_MINUTES = 240;

export const AMENITY_OPTIONS = [
  'projector',
  'tv',
  'whiteboard',
  'video_conference',
  'sound_system',
  'wifi',
] as const;

export type AmenityOption = (typeof AMENITY_OPTIONS)[number];

export const SESSION_COOKIE_NAME = 'mr_session';
export const SESSION_MAX_AGE_DAYS = 7;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
