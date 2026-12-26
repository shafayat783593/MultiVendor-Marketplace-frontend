import { BadgeCheck, Truck, Wallet } from 'lucide-react';
import { Logo } from '@/components/site/logo';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { GuestGuard } from '@/components/auth/role-guard';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuestGuard>
      <div className="grid min-h-svh lg:grid-cols-2">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0c1a15] p-12 text-white lg:flex">
          <div
            aria-hidden
            className="absolute -top-24 -right-24 size-96 rounded-full bg-emerald-500/30 blur-3xl"
          />
          <Logo />
          <div className="relative space-y-6">
            <h2 className="max-w-md text-4xl font-bold leading-tight">
              Buy and sell with confidence.
            </h2>
            <ul className="space-y-3 text-sm text-white/80">
              {(
                [
                  [BadgeCheck, 'Sellers reviewed by admins'],
                  [Truck, 'Tracking for every seller'],
                  [Wallet, 'COD, bKash and SSLCommerz'],
                ] as const
              ).map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-3">
                  <Icon className="size-5 text-amber-300" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-white/50">ZappMart Marketplace</p>
        </aside>
        <main className="flex flex-col p-5 sm:p-10">
          <div className="flex items-center justify-between">
            <span className="lg:invisible">
              <Logo />
            </span>
            <ThemeToggle />
          </div>
          <div className="m-auto w-full max-w-sm py-10">{children}</div>
        </main>
      </div>
    </GuestGuard>
  );
}
