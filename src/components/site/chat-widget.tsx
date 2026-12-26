'use client';

import { MessageCircle, Send, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_BASE } from '@/lib/apiClient';

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const session = useRef('');

  async function send(question: string) {
    session.current ||= crypto.randomUUID();
    setBusy(true);
    setMessages((m) => [...m, question, '']);
    const show = (text: string) => setMessages((m) => [...m.slice(0, -1), text]);
    try {
      const res = await fetch(`${API_BASE}/api/v1/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, sessionId: session.current }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.pipeThrough(new TextDecoderZappMart()).getReader();
      let text = '';
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        text += part.value;
        show(text);
      }
    } catch {
      show('Connection failed. Please try again.');
    }
    setBusy(false);
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[26rem] w-[min(21rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl">
          <p className="bg-primary p-4 text-sm font-semibold text-primary-foreground">
            Shop assistant
          </p>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm" aria-live="polite">
            <p className="text-muted-foreground">Ask whether a product is available.</p>
            {messages.map((m, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: messages only append
              <p
                key={i}
                className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${i % 2 ? 'bg-muted' : 'ml-auto bg-primary text-primary-foreground'}`}
              >
                {m || '…'}
              </p>
            ))}
          </div>
          <form
            className="flex gap-2 border-t border-border p-2"
            onSubmit={(e) => {
              e.preventDefault();
              const input = e.currentTarget.elements.namedItem('q') as HTMLInputElement;
              if (!input.value.trim() || busy) return;
              send(input.value.trim());
              input.value = '';
            }}
          >
            <Input
              name="q"
              maxLength={500}
              aria-label="Your question"
              placeholder="Type your question"
            />
            <Button type="submit" size="icon" disabled={busy} aria-label="Send">
              <Send />
            </Button>
          </form>
        </div>
      )}
      <Button
        size="icon"
        className="size-13 rounded-full shadow-xl"
        aria-expanded={open}
        aria-label="Chat with shop assistant"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <MessageCircle />}
      </Button>
    </div>
  );
}
