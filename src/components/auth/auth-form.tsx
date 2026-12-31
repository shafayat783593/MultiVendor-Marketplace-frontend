'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { login, register } from '@/api/auth.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { formValues } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/apiClient';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'superadmin@marketplace.local', password: 'ChangeMe@123' },
  { label: 'Admin', email: 'admin@marketplace.local', password: 'ChangeMe@123' },
  { label: 'Vendor', email: 'demo.vendor@example.com', password: 'ChangeMe@123' },
  { label: 'Customer', email: 'customer@marketplace.local', password: 'ChangeMe@123' },
];

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login';
  const [show, setShow] = useState(false);
  const client = useQueryClient();

  const submit = useMutation({
    mutationFn: (v: Record<string, string>) =>
      isLogin
        ? login({ email: v.email!, password: v.password! })
        : register({
            email: v.email!,
            password: v.password!,
            fullName: v.fullName!,
            phone: v.phone,
          }),
    // GuestGuard sees the new session and redirects to the role's dashboard
    onSuccess: () => {
      client.clear();
      toast.success(isLogin ? 'Welcome back' : 'Account created');
      window.location.reload();
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });

  const handleDemoLogin = (email: string, password: string) => {
    submit.mutate({ email, password });
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">
        {isLogin ? 'Sign in' : 'Create account'}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isLogin ? 'Enter your email and password.' : 'Shop now, or apply to sell later.'}
      </p>
      <form
        className="mt-7 grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit.mutate(formValues(e.currentTarget));
        }}
      >
        {!isLogin && (
          <>
            <Field label="Full name">
              <Input name="fullName" required minLength={2} autoComplete="name" />
            </Field>
            <Field label="Phone (optional)">
              <Input
                name="phone"
                pattern="01[3-9][0-9]{8}"
                title="01XXXXXXXXX"
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
              />
            </Field>
          </>
        )}
        <Field label="Email">
          <Input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password" hint={isLogin ? undefined : 'At least 8 characters'}>
          <span className="relative">
            <Input
              name="password"
              type={show ? 'text' : 'password'}
              required
              minLength={isLogin ? 1 : 8}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              className="pr-11"
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
        </Field>
        <Button type="submit" size="lg" disabled={submit.isPending}>
          {submit.isPending && <Loader2 className="animate-spin" />}
          {isLogin ? 'Sign in' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isLogin ? 'New here? ' : 'Already registered? '}
        <Link
          href={isLogin ? '/register' : '/login'}
          className="font-medium text-primary hover:underline"
        >
          {isLogin ? 'Create an account' : 'Sign in'}
        </Link>
      </p>

      {isLogin && (
        <div className="mt-6 border-t pt-5">
          <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Demo Login
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.email}
                type="button"
                variant="outline"
                size="sm"
                disabled={submit.isPending}
                onClick={() => handleDemoLogin(account.email, account.password)}
                className="justify-start text-xs"
              >
                {account.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
