import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { QueryProvider } from '@/components/providers/query-provider';
import { Toaster } from '@/components/ui/sonner';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'ZappMart Marketplace | Multi-vendor marketplace',
    template: '%s | ZappMart Marketplace',
  },
  description:
    'Products from approved sellers in Bangladesh. BDT pricing with SSLCommerz, bKash and cash on delivery.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <Toaster />
            {children}
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
