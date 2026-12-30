import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storeService } from '../services/storeService';
import type { CartItem, Coupon, Product } from '../types/store';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, selectedVariations?: Record<string, string>, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  itemCount: number;
  cartPulseKey: number;
}

const CART_STORAGE_KEY = 'pawflect_cart_v1';

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function computeUnitPrice(product: Product, selectedVariations: Record<string, string>): number {
  const base = product.discount_price !== null ? product.discount_price : product.price;
  let delta = 0;
  for (const variation of product.variations || []) {
    const chosenLabel = selectedVariations[variation.name];
    const opt = variation.options.find((o) => o.label === chosenLabel);
    if (opt?.priceDelta) delta += opt.priceDelta;
  }
  return Math.max(0, base + delta);
}

export function getDefaultVariations(product: Product): Record<string, string> {
  const defaults: Record<string, string> = {};
  for (const v of product.variations || []) {
    if (v.options.length > 0) defaults[v.name] = v.options[0].label;
  }
  return defaults;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addToCart = useCallback(
    (product: Product, selectedVariations?: Record<string, string>, quantity = 1) => {
      const variations = selectedVariations && Object.keys(selectedVariations).length > 0
        ? selectedVariations
        : getDefaultVariations(product);
      const varKey = Object.entries(variations)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join('|');
      const cartItemId = `${product.id}__${varKey}`;
      const unitPrice = computeUnitPrice(product, variations);

      setItems((prev) => {
        const existing = prev.find((i) => i.id === cartItemId);
        if (existing) {
          return prev.map((i) =>
            i.id === cartItemId ? { ...i, quantity: Math.min(product.stock, i.quantity + quantity) } : i
          );
        }
        return [...prev, { id: cartItemId, product, selectedVariations: variations, unitPrice, quantity }];
      });
      setCartPulseKey((k) => k + 1);
    },
    []
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== cartItemId));
  }, []);

  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== cartItemId));
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === cartItemId ? { ...i, quantity } : i)));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal < appliedCoupon.min_order) return 0;
    if (appliedCoupon.discount_type === 'percentage') {
      return Number(((subtotal * appliedCoupon.discount_value) / 100).toFixed(2));
    }
    return Math.min(subtotal, appliedCoupon.discount_value);
  }, [appliedCoupon, subtotal]);

  const shippingFee = useMemo(() => {
    if (items.length === 0) return 0;
    return subtotal - discountAmount >= 75 ? 0 : 9;
  }, [items.length, subtotal, discountAmount]);

  const total = useMemo(
    () => Math.max(0, Number((subtotal - discountAmount + shippingFee).toFixed(2))),
    [subtotal, discountAmount, shippingFee]
  );

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const applyCouponCode = useCallback(
    async (code: string) => {
      const res = await storeService.validateCoupon(code, subtotal);
      if (res.valid && res.coupon) {
        setAppliedCoupon(res.coupon);
        return { ok: true, message: res.message };
      }
      return { ok: false, message: res.message };
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => setAppliedCoupon(null), []);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        subtotal,
        discountAmount,
        shippingFee,
        total,
        itemCount,
        cartPulseKey,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
