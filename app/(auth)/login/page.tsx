import { Card } from '@/components/ui/Card';
import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-fg">Smart Meeting Room</h1>
          <p className="text-fg-muted text-sm mt-1">เข้าสู่ระบบเพื่อจองห้องประชุม</p>
        </div>
        <Card>
          <LoginForm />
        </Card>
      </div>
    </main>
  );
}
