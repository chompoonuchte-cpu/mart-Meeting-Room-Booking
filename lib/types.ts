export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  displayName: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface UserRow extends User {
  passwordHash: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  location: string | null;
  amenities: string[];
  coverImage: string | null;
  isActive: boolean;
  createdAt: string;
  images?: RoomImage[];
}

export interface RoomImage {
  id: string;
  roomId: string;
  path: string;
  sortOrder: number;
}

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  title: string;
  date: string;
  startAt: string;
  endAt: string;
  createdAt: string;
}

export interface BookingWithMeta extends Booking {
  userName: string;
  roomName: string;
}

export interface SessionPayload {
  userId: string;
  role: Role;
  displayName: string;
}
