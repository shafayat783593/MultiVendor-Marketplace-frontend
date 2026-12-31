'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_KEY = 'ZappMart_cart';
const WISHLIST_KEY = 'ZappMart_wishlist';
const COMPARE_KEY = 'ZappMart_compare';

interface CartItem {
  productId: string;
  quantity: number;
}

interface MarketStoreValue {
  cart: CartItem[];
  wishlist: Set<string>;
  compare: Set<string>;
  cartCount: number;
  isLoggedIn: boolean;
  user: { id: string; email: string; name: string } | null;
  addToCart: (productId: string, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => boolean;
  isInWishlist: (productId: string) => boolean;
  toggleCompare: (productId: string) => boolean;
  isInCompare: (productId: string) => boolean;
  login: (user: { id: string; email: string; name: string }) => void;
  logout: () => void;
}

const defaultUser = null;

const MarketStoreContext = createContext<MarketStoreValue | null>(null);

export function MarketStoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string; name: string } | null>(defaultUser);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [compare, setCompare] = useState<Set<string>>(new Set());

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) setCart(JSON.parse(rawCart));
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      if (rawWish) setWishlist(new Set(JSON.parse(rawWish)));
      const rawComp = localStorage.getItem(COMPARE_KEY);
      if (rawComp) setCompare(new Set(JSON.parse(rawComp)));
      const rawUser = localStorage.getItem('ZappMart_user');
      if (rawUser) setUser(JSON.parse(rawUser));
    } catch {
      // ignore parse errors
    }
  }, []);

  const persist = useCallback((key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      setCart((prev) => {
        const next = [...prev];
        const existing = next.find((i) => i.productId === productId);
        if (existing) existing.quantity += quantity;
        else next.push({ productId, quantity });
        persist(CART_KEY, next);
        return next;
      });
    },
    [persist]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => {
        const next = prev.filter((i) => i.productId !== productId);
        persist(CART_KEY, next);
        return next;
      });
    },
    [persist]
  );

  const setCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      setCart((prev) => {
        const next = prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
        persist(CART_KEY, next);
        return next;
      });
    },
    [persist]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    persist(CART_KEY, []);
  }, [persist]);

  const toggleWishlist = useCallback(
    (productId: string): boolean => {
      const currently = wishlist.has(productId);
      setWishlist((prev) => {
        const next = new Set(prev);
        if (currently) next.delete(productId);
        else next.add(productId);
        persist(WISHLIST_KEY, [...next]);
        return next;
      });
      return !currently;
    },
    [wishlist, persist]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.has(productId), [wishlist]);

  const toggleCompare = useCallback(
    (productId: string): boolean => {
      const currently = compare.has(productId);
      setCompare((prev) => {
        const next = new Set(prev);
        if (currently) next.delete(productId);
        else next.add(productId);
        persist(COMPARE_KEY, [...next]);
        return next;
      });
      return !currently;
    },
    [compare, persist]
  );

  const isInCompare = useCallback((productId: string) => compare.has(productId), [compare]);

  const login = useCallback(
    (u: { id: string; email: string; name: string }) => {
      setUser(u);
      persist('ZappMart_user', u);
    },
    [persist]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('ZappMart_user');
  }, []);

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      compare,
      cartCount,
      isLoggedIn: !!user,
      user,
      addToCart,
      removeFromCart,
      setCartQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      toggleCompare,
      isInCompare,
      login,
      logout,
    }),
    [
      cart,
      wishlist,
      compare,
      cartCount,
      user,
      addToCart,
      removeFromCart,
      setCartQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      toggleCompare,
      isInCompare,
      login,
      logout,
    ]
  );

  return <MarketStoreContext.Provider value={value}>{children}</MarketStoreContext.Provider>;
}

export function useMarketStore(): MarketStoreValue {
  const ctx = useContext(MarketStoreContext);
  if (!ctx) {
    throw new Error('useMarketStore must be used within a MarketStoreProvider');
  }
  return ctx;
}
