'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Role } from '@/lib/types';

interface SidebarProps {
  displayName: string;
  role: Role;
}

const userLinks = [
  { href: '/rooms', label: 'ห้องประชุม' },
  { href: '/calendar', label: 'ปฏิทิน' },
  { href: '/my-bookings', label: 'การจองของฉัน' },
];

const adminLinks = [
  { href: '/admin/rooms', label: 'จัดการห้อง' },
  { href: '/admin/users', label: 'จัดการผู้ใช้' },
];

export function Sidebar({ displayName, role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  const nav = (
    <nav className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-border">
        <h2 className="text-lg font-semibold text-brand">Meeting Room</h2>
      </div>

      <div className="flex-1 px-3 py-4 space-y-1">
        {userLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setMobileOpen(false)}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${pathname.startsWith(link.href)
                ? 'bg-brand-subtle text-brand'
                : 'text-fg-muted hover:bg-surface hover:text-fg'}`}
          >
            {link.label}
          </a>
        ))}

        {role === 'admin' && (
          <>
            <div className="pt-4 pb-1 px-3">
              <span className="text-xs font-medium text-fg-subtle uppercase tracking-wider">
                Admin
              </span>
            </div>
            {adminLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors
                  ${pathname.startsWith(link.href)
                    ? 'bg-brand-subtle text-brand'
                    : 'text-fg-muted hover:bg-surface hover:text-fg'}`}
              >
                {link.label}
              </a>
            ))}
          </>
        )}
      </div>

      <div className="border-t border-border px-4 py-4">
        <p className="text-sm font-medium text-fg truncate">{displayName}</p>
        <p className="text-xs text-fg-muted capitalize">{role}</p>
        <button
          onClick={handleLogout}
          className="mt-2 text-sm text-fg-muted hover:text-danger transition-colors"
        >
          ออกจากระบบ
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-brand">Meeting Room</h2>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-fg-muted p-1">
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-card shadow-xl">{nav}</div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border">
        {nav}
      </aside>
    </>
  );
}
