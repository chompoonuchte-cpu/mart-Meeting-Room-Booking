import { requirePageAdmin } from '@/lib/auth/guard';
import { AppShell } from '@/components/app-shell/AppShell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageAdmin();
  return <AppShell session={session}>{children}</AppShell>;
}
