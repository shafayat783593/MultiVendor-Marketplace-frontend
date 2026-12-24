import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Shown when an authenticated user lacks the required role. */
export default function AccessDenied({
  role,
  required,
}: {
  role?: string;
  required?: string[];
}) {
  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-7" />
      </span>
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">Access denied</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          {role ? (
            <>
              Your account (<span className="font-medium capitalize">{role}</span>) does not
              have permission to view this page.
            </>
          ) : (
            'Your account does not have permission to view this page.'
          )}
          {required && required.length > 0 && (
            <>
              {' '}
              Required role{required.length > 1 ? 's' : ''}:{' '}
              <span className="font-medium">{required.join(', ')}</span>.
            </>
          )}
        </p>
      </div>
      <Button asChild variant="outline">
        <Link href="/">
          <ArrowLeft className="mr-2 size-4" />
          Back to store
        </Link>
      </Button>
    </div>
  );
}
