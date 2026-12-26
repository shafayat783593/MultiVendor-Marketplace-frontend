import { Zap } from 'lucide-react';
import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Zap className="size-5 fill-current" />
      </span>
      <span className="text-lg font-bold tracking-tight">
        ZappMart<span className="text-highlight">.</span>
      </span>
    </Link>
  );
}
