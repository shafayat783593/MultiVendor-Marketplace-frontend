import { ChatWidget } from '@/components/site/chat-widget';
import { Footer } from '@/components/site/footer';
import { Navbar } from '@/components/site/navbar';

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="w-full flex-1">{children}</main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
