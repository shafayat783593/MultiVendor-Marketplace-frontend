'use client';

import { Image as ImageIcon } from 'lucide-react';

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/**
 * Renders a product image with a clean, branded placeholder fallback when no
 * image URL is available.
 */
export function ProductImage({ src, alt, className }: ProductImageProps) {
  return (
    <div className={['relative overflow-hidden', className].filter(Boolean).join(' ')}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className="block w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/50 text-muted-foreground">
          <ImageIcon className="h-10 w-10 mx-auto opacity-50" aria-hidden="true" />
          <p className="mt-2 text-xs text-center text-muted-foreground">
            No image available
          </p>
        </div>
      )}
    </div>
  );
}
