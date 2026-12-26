'use client';

import { useState } from 'react';
import type { Slide } from './types';

const HIGGS_HOST = 'd8j0ntlcm91z4.cloudfront.net';
/** Shown when the real photo cannot be loaded, so the hero is never empty. */
const FALLBACK = '/seed/hero-fallback-shoe.svg';

/** Higgsfield pictures go through their resizing proxy. Other pictures are used as they are. */
export function imageSrc(url: string, width: number) {
  if (!url.includes(HIGGS_HOST)) return url;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${width}&q=85`;
}

/** width / height of the shoe itself (not of the whole picture) */
export function shoeRatio({ bbox, width, height }: Slide) {
  const [x0, y0, x1, y1] = bbox;
  return ((x1 - x0) * width) / ((y1 - y0) * height);
}

/**
 * Crops the picture to the shoe with CSS. The parent decides the size;
 * the image is scaled and moved so that only the `bbox` area is visible.
 */
export function ShoeImage({ slide, width }: { slide: Slide; width: number }) {
  const [failed, setFailed] = useState(false);
  const [x0, y0, x1, y1] = slide.bbox;
  const boxWidth = x1 - x0;
  const boxHeight = y1 - y0;

  const style: React.CSSProperties = failed
    ? { width: '100%', height: '100%', left: 0, top: 0, objectFit: 'contain' }
    : {
        width: `${100 / boxWidth}%`,
        height: `${100 / boxHeight}%`,
        left: `${(-x0 / boxWidth) * 100}%`,
        top: `${(-y0 / boxHeight) * 100}%`,
      };

  return (
    // biome-ignore lint/performance/noImgElement: cropped cut-outs need a plain img
    <img
      src={failed ? FALLBACK : imageSrc(slide.image, width)}
      alt=""
      draggable={false}
      style={style}
      onError={() => setFailed(true)}
      // the error can happen before React is ready, so check again when the element appears
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
    />
  );
}
