'use client';

import { useRef, useState } from 'react';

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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? ''}/api/v1/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, sessionId: session.current }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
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
    <div className="fixed right-4 bottom-20 z-50 flex flex-col items-end gap-3 lg:bottom-6">
      {open && (
        <div className="flex h-96 w-[min(20rem,calc(100vw-2rem))] flex-col rounded-2xl border border-border bg-card shadow-xl">
          <p className="border-b border-border p-3 font-bold">Shop assistant</p>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm" aria-live="polite">
            <p className="text-muted-foreground">Ask me whether a product is available.</p>
            {messages.map((m, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: messages only append
              <p
                key={i}
                className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 ${i % 2 ? 'bg-muted' : 'ml-auto bg-primary text-primary-foreground'}`}
              >
                {m || 'â€¦'}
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
            <input
              name="q"
              maxLength={500}
              aria-label="Your question"
              placeholder="Type your question"
              className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
            >
              Send
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground shadow-lg"
      >
        {open ? 'Close' : 'Ask us'}
      </button>
    </div>
  );
}
