import { redirect } from 'next/navigation';
import { getVerifiedSession } from '@/lib/auth/guard';

export default async function RootPage() {
  const session = await getVerifiedSession();
  if (session) redirect('/rooms');
  redirect('/login');
}
