import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, 'กรุณากรอก username'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
});

export const createBookingSchema = z.object({
  roomId: z.string().min(1),
  title: z.string().min(1, 'กรุณากรอกหัวข้อการประชุม').max(200),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'รูปแบบวันที่ไม่ถูกต้อง'),
  startAt: z.string().min(1),
  endAt: z.string().min(1),
});

export const roomSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อห้อง').max(100),
  capacity: z.number().int().min(1, 'ความจุต้องมากกว่า 0'),
  location: z.string().optional(),
  amenities: z.array(z.string()).optional(),
});

export const createUserSchema = z.object({
  username: z.string().min(3, 'Username ต้องมีอย่างน้อย 3 ตัวอักษร').max(50),
  displayName: z.string().min(1, 'กรุณากรอกชื่อแสดง').max(100),
  password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'),
  role: z.enum(['admin', 'user']),
});

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  role: z.enum(['admin', 'user']).optional(),
  isActive: z.boolean().optional(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'),
});
