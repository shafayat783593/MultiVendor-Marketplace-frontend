import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { MarketStoreProvider } from '@/hooks/useMarketStore';
import { QueryProvider } from '@/components/providers/query-provider';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'Stream Electronics | Bangladesh\'s Trusted Electronics Marketplace',
  description: 'Genuine electronics from approved sellers. BDT pricing, bKash, SSLCommerz, Visa/Mastercard and Cash on Delivery.',
  openGraph: {
    siteName: 'Stream Electronics',
    title: 'Stream Electronics | Premium Electronics Marketplace',
    description: 'Shop smartphones, laptops, audio, gaming gear and more from verified vendors.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <Toaster />
            <MarketStoreProvider>{children}</MarketStoreProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
