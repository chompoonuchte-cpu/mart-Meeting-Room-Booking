'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Input, Field, Select } from '@/components/ui/Input';
import type { User } from '@/lib/types';

interface AdminUsersProps {
  initialUsers: User[];
  currentUserId: string;
}

export function AdminUsers({ initialUsers, currentUserId }: AdminUsersProps) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create form
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');

  // Reset password form
  const [newPassword, setNewPassword] = useState('');

  async function refreshUsers() {
    const res = await fetch('/api/users');
    if (res.ok) setUsers(await res.json());
  }

  async function handleCreate() {
    setError('');
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, displayName, password, role }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setShowCreate(false);
    await refreshUsers();
  }

  async function handleUpdate() {
    if (!editUser) return;
    setError('');
    const res = await fetch(`/api/users/${editUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName, role }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setEditUser(null);
    await refreshUsers();
  }

  async function toggleActive(user: User) {
    setError('');
    const res = await fetch(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }
    await refreshUsers();
  }

  async function handleDelete(user: User) {
    if (!confirm(`ลบผู้ใช้ ${user.username}?`)) return;
    setError('');
    const res = await fetch(`/api/users/${user.id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }
    await refreshUsers();
  }

  async function handleResetPassword() {
    if (!resetUser) return;
    setError('');
    setSuccess('');
    const res = await fetch(`/api/users/${resetUser.id}/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPassword }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setSuccess('รีเซ็ตรหัสผ่านสำเร็จ');
    setResetUser(null);
    setNewPassword('');
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="danger">{error}</Alert>}
      {success && <Alert tone="success">{success}</Alert>}

      <div className="flex justify-end">
        <Button onClick={() => {
          setShowCreate(true);
          setUsername(''); setDisplayName(''); setPassword(''); setRole('user'); setError('');
        }}>
          เพิ่มผู้ใช้
        </Button>
      </div>

      {users.map((user) => (
        <Card key={user.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-fg">{user.displayName}</h3>
              <Badge tone={user.role === 'admin' ? 'brand' : 'default'}>{user.role}</Badge>
              <Badge tone={user.isActive ? 'success' : 'danger'}>{user.isActive ? 'เปิด' : 'ปิด'}</Badge>
            </div>
            <p className="text-sm text-fg-muted">@{user.username}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="secondary" onClick={() => {
              setEditUser(user); setDisplayName(user.displayName); setRole(user.role); setError('');
            }}>แก้ไข</Button>
            <Button size="sm" variant="secondary" onClick={() => {
              setResetUser(user); setNewPassword(''); setError(''); setSuccess('');
            }}>รีเซ็ตรหัส</Button>
            <Button size="sm" variant={user.isActive ? 'danger' : 'primary'} onClick={() => toggleActive(user)}>
              {user.isActive ? 'ปิด' : 'เปิด'}
            </Button>
            {user.id !== currentUserId && (
              <Button size="sm" variant="ghost" onClick={() => handleDelete(user)}>ลบ</Button>
            )}
          </div>
        </Card>
      ))}

      {showCreate && (
        <Modal open onClose={() => setShowCreate(false)} title="เพิ่มผู้ใช้ใหม่">
          {error && <Alert tone="danger" className="mb-3">{error}</Alert>}
          <div className="space-y-4">
            <Field label="Username" htmlFor="new-username">
              <Input id="new-username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </Field>
            <Field label="ชื่อแสดง" htmlFor="new-display">
              <Input id="new-display" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field label="รหัสผ่าน" htmlFor="new-password">
              <Input id="new-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <Field label="Role" htmlFor="new-role">
              <Select id="new-role" value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'user')}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>ยกเลิก</Button>
            <Button onClick={handleCreate} disabled={!username || !displayName || !password}>บันทึก</Button>
          </div>
        </Modal>
      )}

      {editUser && (
        <Modal open onClose={() => setEditUser(null)} title="แก้ไขผู้ใช้">
          {error && <Alert tone="danger" className="mb-3">{error}</Alert>}
          <div className="space-y-4">
            <Field label="ชื่อแสดง" htmlFor="edit-display">
              <Input id="edit-display" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field label="Role" htmlFor="edit-role">
              <Select id="edit-role" value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'user')}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditUser(null)}>ยกเลิก</Button>
            <Button onClick={handleUpdate}>บันทึก</Button>
          </div>
        </Modal>
      )}

      {resetUser && (
        <Modal open onClose={() => setResetUser(null)} title={`รีเซ็ตรหัสผ่าน: ${resetUser.username}`}>
          {error && <Alert tone="danger" className="mb-3">{error}</Alert>}
          <Field label="รหัสผ่านใหม่" htmlFor="reset-pw">
            <Input id="reset-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </Field>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetUser(null)}>ยกเลิก</Button>
            <Button onClick={handleResetPassword} disabled={!newPassword}>รีเซ็ต</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
