import { Sidebar } from './Sidebar';
import type { SessionPayload } from '@/lib/types';

interface AppShellProps {
  session: SessionPayload;
  children: React.ReactNode;
}

export function AppShell({ session, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-bg">
      <Sidebar displayName={session.displayName} role={session.role} />
      <main className="lg:pl-64 pt-14 lg:pt-0">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
