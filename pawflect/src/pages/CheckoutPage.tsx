import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, ShoppingBag, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { storeService } from '../services/storeService';

export const CheckoutPage: React.FC = () => {
  const {
    items,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    clearCart,
  } = useCart();
  const { refreshStore } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-[#F2E6D5] flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-7 h-7 text-[#9C7358]" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#2D1508]">Your bag is empty</h1>
        <p className="text-sm text-[#7A543E] mt-2">Add a few Pawflect favorites before checking out.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A2511] text-white text-sm font-semibold"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await applyCouponCode(couponInput);
    setCouponMsg(res.message);
    if (res.ok) setCouponInput('');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await storeService.createOrder({
        customer_name: fullName.trim(),
        customer_email: email.trim(),
        customer_phone: phone.trim(),
        shipping_address: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
        },
        items: items.map((i) => ({
          product_id: i.product.id,
          product_name: i.product.name,
          product_image: i.product.images[0] || '/images/prod-bed.jpg',
          selected_variations: i.selectedVariations,
          unit_price: i.unitPrice,
          quantity: i.quantity,
        })),
        subtotal,
        discount_amount: discountAmount,
        coupon_code: appliedCoupon?.code || null,
        total,
      });

      await refreshStore();
      clearCart();
      navigate(`/order-confirmation/${order.order_number}`, { state: { order } });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A543E] hover:text-[#4A2511] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </Link>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508] mb-8">
        Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Customer & Shipping */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE3D3] space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#2D1508]">
              1. Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0192"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE3D3] space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#2D1508]">
              2. Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="742 Evergreen Terrace, Apt 4B"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                  State / Province
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="CA"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94110"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Country</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE3D3] space-y-6 sticky top-24">
            <h2 className="font-display text-xl font-semibold text-[#2D1508]">Order Summary</h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3.5">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-[#FAF3E8] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#2D1508] truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-[#7A543E]">
                      Qty {item.quantity}
                      {Object.values(item.selectedVariations).length > 0
                        ? ` · ${Object.values(item.selectedVariations).join(', ')}`
                        : ''}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#2D1508]">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-4 border-t border-[#F2E6D5]">
              {!appliedCoupon ? (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-[#9C7358] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (PAWFLECT15)"
                      className="w-full pl-9 pr-3 py-2.5 rounded-full bg-[#FAF3E8] border border-[#E2D2BF] text-xs focus:outline-none focus:border-[#E89611]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCoupon}
                    className="px-4 py-2 rounded-full bg-[#F2E6D5] text-[#4A2511] text-xs font-semibold hover:bg-[#E89611] hover:text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between px-3.5 py-2 rounded-full bg-[#FDE8C4]/60 text-xs font-semibold text-[#4A2511]">
                  <span>
                    Coupon {appliedCoupon.code} (-${discountAmount.toFixed(2)})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="underline text-[#7A543E] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              {couponMsg && !appliedCoupon && (
                <p className="text-xs text-[#7A543E] mt-1.5">{couponMsg}</p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 pt-4 border-t border-[#F2E6D5] text-sm">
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
              <div className="flex justify-between text-lg font-bold text-[#2D1508] pt-3 border-t border-[#F2E6D5]">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              id="place-order-btn"
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#4A2511] text-[#FFF9F0] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#E89611] transition-colors shadow-md cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Placing Order...' : `Complete Order · $${total.toFixed(2)}`}</span>
            </button>

            <p className="text-[11px] text-center text-[#9C7358] flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#E89611]" />
              <span>30-day comfort guarantee &amp; encrypted checkout</span>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
