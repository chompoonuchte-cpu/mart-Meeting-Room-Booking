import { PageHeader } from '@/components/ui';
import { AdminUsers } from './AdminUsers';
import { listUsers } from '@/lib/db/users';
import { requirePageAdmin } from '@/lib/auth/guard';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const session = await requirePageAdmin();
  const users = listUsers();

  return (
    <div>
      <PageHeader title="จัดการผู้ใช้" description="เพิ่ม แก้ไข และจัดการบัญชีผู้ใช้" />
      <AdminUsers initialUsers={users} currentUserId={session.userId} />
    </div>
  );
}
