'use client';

import { useEffect, useRef, useState } from 'react';
import { EASE, prefersReducedMotion } from './animations';

/** A short text that slides out upwards and the new one slides in from below. */
export function SlidingText({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const element = ref.current;
    if (!element || value === shown) return;
    if (prefersReducedMotion()) {
      setShown(value);
      return;
    }
    const leave = element.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translateY(-100%)', opacity: 0 },
      ],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    );
    leave.onfinish = () => {
      setShown(value);
      leave.cancel();
      element.animate(
        [
          { transform: 'translateY(100%)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 420, easing: EASE.out },
      );
    };
    return () => leave.cancel();
  }, [value, shown]);

  return (
    <span className="mask">
      <span ref={ref} style={{ display: 'inline-block' }}>
        {shown}
      </span>
    </span>
  );
}

/**
 * The huge model name behind the shoe. On change the old letters sink under
 * their mask, then the new letters rise. It is scaled so that every name is
 * about as wide as "Aero Drift".
 */
export function GiantName({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(name);
  const hasChanged = useRef(false);

  // step 1: sink the old letters, then switch the text
  useEffect(() => {
    if (name === shown) return;
    hasChanged.current = true;
    const letters = [...(ref.current?.querySelectorAll<HTMLElement>('.ch') ?? [])];
    if (prefersReducedMotion() || letters.length === 0) {
      setShown(name);
      return;
    }
    const animations = letters.map((letter, i) =>
      letter.animate([{ transform: 'none' }, { transform: 'translateY(105%)' }], {
        duration: 320,
        delay: i * 16,
        easing: EASE.in,
        fill: 'forwards',
      }),
    );
    // a newer name cancels this swap
    let cancelled = false;
    Promise.all(animations.map((a) => a.finished))
      .then(() => !cancelled && setShown(name))
      .catch(() => {});
    return () => {
      cancelled = true;
      for (const animation of animations) animation.cancel();
    };
  }, [name, shown]);

  // step 2: raise the new letters and fit the width
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const fit = () => {
      element.style.setProperty('--gk', '1');
      const canvas = document.createElement('canvas').getContext('2d');
      if (!canvas) return;
      canvas.font = `900 100px ${getComputedStyle(element).fontFamily}`;
      const widthOf = (text: string) => canvas.measureText(text.replace(' ', '')).width;
      const scale = Math.min(1, widthOf('Aero Drift') / widthOf(shown));
      element.style.setProperty('--gk', String(scale));
    };
    fit();
    document.fonts.ready.then(fit);

    if (!hasChanged.current || prefersReducedMotion()) return;
    element.querySelectorAll<HTMLElement>('.ch').forEach((letter, i) => {
      letter.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], {
        duration: 820,
        delay: i * 34,
        easing: EASE.outStrong,
        fill: 'backwards',
      });
    });
  }, [shown]);

  return (
    <div ref={ref} className="giant px" data-d="14" aria-hidden="true">
      {shown.split(' ').map((word, wordIndex) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: words never reorder
        <span key={`${shown}-${wordIndex}`} className="word">
          {[...word].map((letter, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: letters never reorder
            <span key={i} className="ch">
              {letter}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
