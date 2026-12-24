'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, LogIn, Mail, Lock, Store } from 'lucide-react';
import { toast } from 'sonner';
import { login } from '@/api/auth.api';
import { getApiErrorMessage } from '@/lib/apiClient';
import { dashboardForRole } from '@/lib/roleGuard';
import { useQueryClient } from '@tanstack/react-query';
import { ME_QUERY_KEY } from '@/hooks/auth.hook';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GuestGuard } from '@/components/auth/role-guard';

interface LoginValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  return (
    <GuestGuard>
      <LoginScreen />
    </GuestGuard>
  );
}

function LoginScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginValues>({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: LoginValues) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await login(values);
      const role = res.data?.user?.role;

      // Reset the form immediately on success.
      reset();
      queryClient.clear();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });

      toast.success('Welcome back!', {
        description: role ? `Signed in as ${role.toLowerCase()}` : undefined,
      });

      // Redirect by role.
      router.replace(dashboardForRole(role));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Login failed'));
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-svh lg:h-svh lg:overflow-hidden lg:grid-cols-[minmax(0,480px)_1fr] xl:grid-cols-[minmax(0,520px)_1fr]">
      {/* Form side */}
      <div className="flex flex-col gap-6 px-6 py-6 sm:px-10 sm:py-8 lg:gap-8 lg:px-14 lg:py-10">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground shadow-sm">
            SE
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-foreground">
              Stream Electronics
            </span>
            <span className="block text-[11px] font-semibold text-muted-foreground">
              Multi-vendor marketplace
            </span>
          </span>
        </Link>

        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-sm space-y-5">
            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Welcome back
              </h1>
              <p className="text-sm font-medium text-muted-foreground">
                Sign in to your account to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="h-11 rounded-xl border-2 border-border pl-10 text-sm font-medium focus-visible:border-primary"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email address',
                      },
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="h-11 rounded-xl border-2 border-border pl-10 pr-11 text-sm font-medium focus-visible:border-primary"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'At least 6 characters' },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden />
                    ) : (
                      <Eye className="size-4" aria-hidden />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="h-12 w-full rounded-xl text-sm font-extrabold shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 size-4" />
                    Sign in
                  </>
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link
                href="/register"
                className="font-bold text-primary underline-offset-4 hover:underline"
              >
                Create one
              </Link>
            </p>

            <div className="rounded-xl border-2 border-border bg-muted/40 p-4 text-xs font-medium text-muted-foreground">
              <p className="mb-1 font-bold text-foreground">Demo accounts</p>
              <p>customer@marketplace.local · vendor1@marketplace.local · admin@marketplace.local</p>
              <p className="mt-0.5">Password: ChangeMe@123</p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground lg:text-left">
          © {new Date().getFullYear()} Stream Electronics. All rights reserved.
        </p>
      </div>

      {/* Brand side */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1f237a] via-primary to-[#6a6fe0] p-12 text-white">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 -left-24 size-80 rounded-full bg-black/10 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-2">
          <span className="grid size-11 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
            <Store className="size-5" />
          </span>
          <span className="text-xl font-extrabold text-white">Stream Electronics</span>
        </div>
        <div className="relative space-y-4">
          <p className="max-w-md text-4xl font-black leading-tight tracking-tight text-white">
            Genuine electronics from approved sellers — all across Bangladesh.
          </p>
          <div className="flex gap-8 border-t border-white/20 pt-6">
            {[
              { value: '100%', label: 'Authentic' },
              { value: '64+', label: 'Districts' },
              { value: '24/7', label: 'Support' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                <p className="text-xs font-semibold text-white/75">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
