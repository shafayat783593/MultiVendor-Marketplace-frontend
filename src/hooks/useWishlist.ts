'use client';

import { useCallback, useSyncExternalStore } from 'react';

const KEY = 'ZappMart_wishlist';
const EVENT = 'wishlist';
const EMPTY = '[]';

const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener('storage', notify);
  };
};
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    return EMPTY;
  }
};

/** Wishlist saved in this browser. */
export function useWishlist() {
  const raw = useSyncExternalStore(subscribe, read, () => EMPTY);
  let ids: string[] = [];
  try {
    ids = JSON.parse(raw);
  } catch {
    // corrupted value: treat as empty
  }
  const toggle = useCallback((id: string) => {
    const current: string[] = JSON.parse(read());
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { ids, has: (id: string) => ids.includes(id), toggle };
}
