'use client';

import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react';
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube } from 'react-icons/fa6';

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer
      className={['border-t-4 border-primary/20 bg-card', className].filter(Boolean).join(' ')}
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-12 grid grid-cols-2 gap-10 lg:grid-cols-4">
          <div className="col-span-2 lg:col-span-1">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <UserIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-foreground">
                ZappMart Electronics
              </span>
            </div>
            <p className="max-w-xs text-sm font-medium leading-relaxed text-muted-foreground">
              Bangladesh&apos;s trusted multi-vendor electronics marketplace. Genuine
              products, approved sellers and fast delivery.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-[0.14em] text-foreground">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <a href="tel:+88029876543" className="hover:text-foreground transition-colors">
                  +880 2 9876543
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <a href="mailto:support@ZappMartelectronics.com" className="hover:text-foreground transition-colors">
                  support@ZappMartelectronics.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <a href="/store-locator" className="hover:text-foreground transition-colors">
                  Find a Store
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>Sat–Thu, 10:00 AM – 08:00 PM</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-[0.14em] text-foreground">
              Shop
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                { label: 'New Arrivals', href: '/' },
                { label: 'All Departments', href: '/shop' },
                { label: 'Vendors', href: '/vendors' },
                { label: 'Track Order', href: '/customer/orders' },
                { label: 'Returns', href: '/returns' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-[0.14em] text-foreground">
              Company
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Services', href: '/services' },
                { label: 'Contact', href: '/contact' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms of Service', href: '/terms' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t-2 border-border pt-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center gap-3">
              <p className="text-sm text-muted-foreground">
                &copy; {year} ZappMart Electronics. All rights reserved.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-[0.14em]">
                Follow us
              </span>
              <div className="flex gap-2">
                {[
                  { label: 'Facebook', Icon: FaFacebookF, href: '#' },
                  { label: 'Instagram', Icon: FaInstagram, href: '#' },
                  { label: 'X', Icon: FaXTwitter, href: '#' },
                  { label: 'YouTube', Icon: FaYoutube, href: '#' },
                ].map(({ label, Icon, href }) => (
                  <a
                    key={label}
                    href={href}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-border bg-background text-muted-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    aria-label={label}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 md:justify-end">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-[0.14em]">
              Accepted payments
            </span>
            <div className="flex gap-3">
              <PaymentBadge label="bKash" color="from-blue-500 to-blue-600" />
              <PaymentBadge label="SSLCommerz" color="from-emerald-500 to-emerald-600" />
              <PaymentBadge label="Visa" color="from-blue-500 to-blue-600" />
              <PaymentBadge label="Mastercard" color="from-orange-500 to-red-600" />
              <PaymentBadge label="COD" color="from-gray-500 to-gray-600" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M10 3a1 1 0 011 1v5c0 .55.45 1 1 1h3c.55 0 1-.45 1-1V3a1 1 0 112 0v5c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V3a1 1 0 011-1z" />
    </svg>
  );
}

interface PaymentBadgeProps {
  label: string;
  color: string;
}

function PaymentBadge({ label, color }: PaymentBadgeProps) {
  return (
    <div
      className={[
        'h-9 rounded-lg flex items-center justify-center px-2.5 text-xs font-bold text-white shadow-sm',
        `bg-gradient-to-r ${color}`,
      ].join(' ')}
      title={label}
    >
      {label}
    </div>
  );
}
