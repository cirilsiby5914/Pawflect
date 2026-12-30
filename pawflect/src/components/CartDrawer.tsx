import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const navigate = useNavigate();

  const freeShippingTarget = 75;
  const remainingForFreeShipping = Math.max(0, freeShippingTarget - (subtotal - discountAmount));
  const progressPct = Math.min(100, ((subtotal - discountAmount) / freeShippingTarget) * 100);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await applyCouponCode(couponInput);
    setCouponFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setCouponInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-[#2D1508]/40 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-[#FFF9F0] shadow-2xl flex flex-col border-l border-[#EBDCCB]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#EBDCCB] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E89611]" />
                <h2 className="font-display text-xl font-semibold text-[#2D1508]">Your Bag</h2>
              </div>
              <button
                onClick={closeCart}
                className="p-2 rounded-full hover:bg-[#F2E6D5] text-[#4A2511] transition-colors cursor-pointer"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping progress */}
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#FAF3E8] border-b border-[#EBDCCB]">
                <p className="text-xs font-medium text-[#4A2511] mb-2">
                  {remainingForFreeShipping === 0
                    ? 'You unlocked complimentary shipping!'
                    : `Add $${remainingForFreeShipping.toFixed(2)} more for complimentary shipping`}
                </p>
                <div className="h-1.5 w-full bg-[#E6D6C3] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    className="h-full bg-[#E89611] rounded-full"
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F2E6D5] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#9C7358]" />
                  </div>
                  <p className="font-display text-lg font-semibold text-[#2D1508]">Your bag is empty</p>
                  <p className="text-sm text-[#7A543E] mt-1 max-w-xs">
                    Explore orthopedic beds, handcrafted collars, and ceramic feeders.
                  </p>
                  <button
                    onClick={() => {
                      closeCart();
                      navigate('/shop');
                    }}
                    className="mt-6 px-6 py-2.5 rounded-full bg-[#4A2511] text-[#FFF9F0] text-sm font-semibold hover:bg-[#E89611] transition-colors cursor-pointer"
                  >
                    Browse Collection
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex gap-4 p-3.5 rounded-2xl bg-white border border-[#EFE3D3]"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-20 h-20 rounded-xl object-cover bg-[#FAF3E8] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#2D1508] leading-snug line-clamp-2">
                          {item.product.name}
                        </h3>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-[#9C7358] hover:text-red-600 transition-colors p-1 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {Object.keys(item.selectedVariations).length > 0 && (
                        <p className="text-xs text-[#7A543E] mt-1">
                          {Object.entries(item.selectedVariations)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(' · ')}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#E2D2BF] bg-[#FAF3E8]">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 text-[#4A2511] hover:text-[#E89611] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-[#2D1508]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 text-[#4A2511] hover:text-[#E89611] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#2D1508]">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer / Checkout */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#EBDCCB] bg-white space-y-4">
                {/* Coupon */}
                {!appliedCoupon ? (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-[#9C7358] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Promo code (e.g. PAWFLECT15)"
                        className="w-full pl-9 pr-3 py-2 rounded-full border border-[#E2D2BF] bg-[#FAF3E8] text-xs text-[#2D1508] focus:outline-none focus:border-[#E89611]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#F2E6D5] text-[#4A2511] text-xs font-semibold hover:bg-[#E89611] hover:text-white transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between px-3.5 py-2 rounded-full bg-[#FDE8C4]/60 border border-[#E89611]/30 text-xs">
                    <span className="font-semibold text-[#4A2511]">
                      Code <span className="text-[#D08008]">{appliedCoupon.code}</span> applied (-$
                      {discountAmount.toFixed(2)})
                    </span>
                    <button
                      onClick={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                      }}
                      className="text-[#7A543E] hover:text-[#2D1508] font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {couponFeedback && !appliedCoupon && (
                  <p className={`text-xs ${couponFeedback.ok ? 'text-emerald-700' : 'text-red-600'}`}>
                    {couponFeedback.msg}
                  </p>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#7A543E]">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#7A543E]">
                    <span>Shipping</span>
                    <span>{shippingFee === 0 ? 'Complimentary' : `$${shippingFee.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#2D1508] pt-2 border-t border-[#F2E6D5]">
                    <span>Estimated Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  id="cart-checkout-btn"
                  onClick={() => {
                    closeCart();
                    navigate('/checkout');
                  }}
                  className="w-full py-3.5 rounded-full bg-[#4A2511] text-[#FFF9F0] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#E89611] transition-colors shadow-md cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
