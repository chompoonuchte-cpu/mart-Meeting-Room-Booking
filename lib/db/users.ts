import { db } from './connection';
import type { User, UserRow, Role } from '@/lib/types';

interface UserDbRow {
  id: string;
  username: string;
  display_name: string;
  password_hash: string;
  role: Role;
  is_active: number;
  created_at: string;
}

function mapUser(row: UserDbRow): User {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}

function mapUserRow(row: UserDbRow): UserRow {
  return {
    ...mapUser(row),
    passwordHash: row.password_hash,
  };
}

export function findById(id: string): UserRow | null {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserDbRow | undefined;
  return row ? mapUserRow(row) : null;
}

export function findByUsername(username: string): UserRow | null {
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserDbRow | undefined;
  return row ? mapUserRow(row) : null;
}

export function listUsers(): User[] {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at').all() as UserDbRow[];
  return rows.map(mapUser);
}

export function createUser(data: {
  id: string;
  username: string;
  displayName: string;
  passwordHash: string;
  role: Role;
}): User {
  db.prepare(
    `INSERT INTO users (id, username, display_name, password_hash, role)
     VALUES (@id, @username, @displayName, @passwordHash, @role)`
  ).run({
    id: data.id,
    username: data.username,
    displayName: data.displayName,
    passwordHash: data.passwordHash,
    role: data.role,
  });
  return findById(data.id)! as User;
}

export function usernameTaken(username: string, excludeId?: string): boolean {
  const row = db.prepare(
    'SELECT id FROM users WHERE username = ? AND id != ?'
  ).get(username, excludeId ?? '') as { id: string } | undefined;
  return !!row;
}

export function countActiveAdmins(): number {
  const row = db.prepare(
    "SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND is_active = 1"
  ).get() as { n: number };
  return row.n;
}

export function updateUser(id: string, data: { displayName?: string; role?: Role; isActive?: boolean }): void {
  const sets: string[] = [];
  const params: Record<string, unknown> = { id };
  if (data.displayName !== undefined) { sets.push('display_name = @displayName'); params.displayName = data.displayName; }
  if (data.role !== undefined) { sets.push('role = @role'); params.role = data.role; }
  if (data.isActive !== undefined) { sets.push('is_active = @isActive'); params.isActive = data.isActive ? 1 : 0; }
  if (sets.length === 0) return;
  db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = @id`).run(params);
}

export function setPassword(id: string, passwordHash: string): void {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);
}

export function deleteUser(id: string): void {
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
}

export function userHasBookings(userId: string): boolean {
  const row = db.prepare('SELECT COUNT(*) AS n FROM bookings WHERE user_id = ?').get(userId) as { n: number };
  return row.n > 0;
}
