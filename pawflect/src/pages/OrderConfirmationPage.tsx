import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import type { Order } from '../types/store';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-[2.25rem] p-8 sm:p-12 border border-[#EFE3D3] shadow-[0_18px_50px_rgba(74,37,17,0.08)] text-center space-y-6"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9 text-emerald-700" />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D08008] mb-2">
            Order Confirmed
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
            Thank you{order?.customer_name ? `, ${order.customer_name.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-sm text-[#7A543E] mt-2">
            Your Pawflect order <span className="font-bold text-[#2D1508]">{orderNumber}</span> is
            confirmed and being prepared with care.
          </p>
        </div>

        {order && (
          <div className="text-left bg-[#FAF3E8] rounded-2xl p-5 border border-[#EBDCCB] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4A2511]">
              <Package className="w-4 h-4 text-[#E89611]" />
              <span>Order Summary</span>
            </div>
            <div className="divide-y divide-[#EBDCCB]">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-2.5 flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#2D1508]">
                      {item.product_name} × {item.quantity}
                    </p>
                    <p className="text-xs text-[#7A543E]">
                      {Object.values(item.selected_variations).join(' · ')}
                    </p>
                  </div>
                  <span className="font-bold text-[#2D1508]">
                    ${(item.unit_price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E2D2BF] flex justify-between font-bold text-base text-[#2D1508]">
              <span>Total Paid</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#4A2511] text-[#FFF9F0] text-sm font-semibold hover:bg-[#E89611] transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
