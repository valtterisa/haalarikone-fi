import { SignupForm } from '@/components/sites-dashboard/auth-forms';

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6">
      <h1 className="font-display text-2xl font-bold">Sign up</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Create a dashboard account for your organization.
      </p>
      <SignupForm />
    </div>
  );
}
