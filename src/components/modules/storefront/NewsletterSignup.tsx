'use client';

import { ArrowRight, Mail } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface NewsletterSignupProps {
  className?: string;
}

export function NewsletterSignup({ className }: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    if (!isValidEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setSubmitting(true);
    // Simulate an async subscription request.
    setTimeout(() => {
      setSubmitting(false);
      toast.success("You're subscribed!", {
        description: 'Use code WELCOME10 for 10% off your first order.',
      });
      setEmail('');
    }, 800);
  };

  return (
    <section
      className={[
        'relative overflow-hidden py-16 border-t border-background bg-background',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="Newsletter signup"
    >
      <div className="absolute inset-0 bg-accent/5 -z-0" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-accent/20 bg-accent/90 p-8 sm:p-12 text-accent-foreground shadow-xl">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Join the ZappMart Club
              </h2>
              <p className="mt-3 text-accent-foreground/90">
                Get early access to new arrivals, flash sales and tech tips.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3" aria-hidden="true" />
                  <span>Weekly deals in your inbox</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldIcon className="h-3 w-3" aria-hidden="true" />
                  <span>No spam, unsubscribe anytime</span>
                </div>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <Label htmlFor="newsletter-email">Email address</Label>
                <Input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={submitting || !isValidEmail(email)}
                  className="flex-1 sm:flex-none bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
                >
                  {submitting ? (
                    'Subscribing…'
                  ) : (
                    <>
                      Subscribe <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-accent-foreground/80">
                First-order coupon: <span className="font-medium">WELCOME10</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 003.053-14.585A1 1 0 0010 3a1 1 0 00-1 1c0 4 2 6 2 6s0 2-2 2-2-2-2-2A1 1 0 007 3a1 1 0 00-1 1A8 8 0 0010 18z"
        clipRule="evenodd"
      />
    </svg>
  );
}
