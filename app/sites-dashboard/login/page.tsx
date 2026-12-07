import { LoginForm } from '@/components/sites-dashboard/auth-forms';

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6">
      <h1 className="font-display text-2xl font-bold">Log in</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Convex Auth · Haalarikone Sites dashboard
      </p>
      <LoginForm />
    </div>
  );
}
