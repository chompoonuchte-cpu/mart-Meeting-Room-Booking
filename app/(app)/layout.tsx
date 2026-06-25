import { requirePageUser } from '@/lib/auth/guard';
import { AppShell } from '@/components/app-shell/AppShell';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageUser();
  return <AppShell session={session}>{children}</AppShell>;
}
