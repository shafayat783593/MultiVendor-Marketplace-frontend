'use client';

import { TopBar } from '@/components/modules/storefront/TopBar';
import { Header } from '@/components/modules/storefront/Header';
import { Navbar } from '@/components/modules/storefront/Navbar';
import { Footer } from '@/components/modules/storefront/Footer';
import { MobileBottomNav } from '@/components/modules/storefront/MobileBottomNav';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <TopBar />
      <Header />
      <Navbar />
      <main className="w-full flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
