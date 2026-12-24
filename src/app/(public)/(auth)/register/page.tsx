'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  Mail,
  Lock,
  User,
  Phone,
  Store,
} from 'lucide-react';
import { toast } from 'sonner';
import { register as registerRequest } from '@/api/auth.api';
import { getApiErrorMessage } from '@/lib/apiClient';
import { dashboardForRole } from '@/lib/roleGuard';
import { ME_QUERY_KEY } from '@/hooks/auth.hook';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GuestGuard } from '@/components/auth/role-guard';

interface RegisterValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export default function RegisterPage() {
  return (
    <GuestGuard>
      <RegisterScreen />
    </GuestGuard>
  );
}

function RegisterScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterValues>({
    defaultValues: { fullName: '', email: '', phone: '', password: '' },
  });

  const onSubmit = async (values: RegisterValues) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await registerRequest({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
      });

      // Reset the form immediately on success.
      reset();
      queryClient.clear();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });

      toast.success('Account created!', {
        description: 'Welcome to Stream Electronics.',
      });

      // Redirect by role (new accounts are CUSTOMER → storefront).
      router.replace(dashboardForRole(res.data?.user?.role));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Registration failed'));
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
                Create your account
              </h1>
              <p className="text-sm font-medium text-muted-foreground">
                Join to shop, sell and track orders.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    className="h-11 rounded-xl border-2 border-border pl-10 text-sm font-medium focus-visible:border-primary"
                    {...register('fullName', {
                      required: 'Full name is required',
                      minLength: { value: 2, message: 'At least 2 characters' },
                    })}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName.message}</p>
                )}
              </div>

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
                <Label htmlFor="phone">Phone (optional)</Label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+8801XXXXXXXXX"
                    className="h-11 rounded-xl border-2 border-border pl-10 text-sm font-medium focus-visible:border-primary"
                    {...register('phone', {
                      pattern: {
                        value: /^[+0-9\s-]{7,20}$/,
                        message: 'Enter a valid phone number',
                      },
                    })}
                  />
                </div>
                {errors.phone && (
                  <p className="text-xs text-destructive">{errors.phone.message}</p>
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
                    autoComplete="new-password"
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

              <Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl text-sm font-extrabold shadow-sm">
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 size-4" />
                    Create account
                  </>
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-bold text-primary underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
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
            One account for shopping, selling and order tracking.
          </p>
          <div className="flex gap-8 border-t border-white/20 pt-6">
            {[
              { value: 'BDT', label: 'Currency' },
              { value: 'COD', label: 'Payments' },
              { value: '7-day', label: 'Returns' },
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
