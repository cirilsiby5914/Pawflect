import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Plus, Star } from 'lucide-react';
import type { Product } from '../types/store';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { addToCart } = useCart();
  const { getCategoryById } = useStore();
  const [added, setAdded] = useState(false);

  const category = getCategoryById(product.category_id);
  const hasDiscount = product.discount_price !== null && product.discount_price < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - (product.discount_price || 0)) / product.price) * 100)
    : 0;

  const colorSwatches =
    product.variations
      ?.flatMap((v) => v.options)
      .filter((o) => Boolean(o.colorHex))
      .slice(0, 4) || [];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      className="group flex flex-col bg-white rounded-3xl border border-[#EFE3D3] overflow-hidden shadow-[0_4px_20px_rgba(74,37,17,0.04)] hover:shadow-[0_14px_34px_rgba(74,37,17,0.10)] transition-all duration-300"
    >
      <Link to={`/product/${product.slug}`} className="relative aspect-square overflow-hidden bg-[#FAF3E8]">
        <img
          src={product.images[0] || '/images/prod-bed.jpg'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />

        {/* Top badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-[#E89611] text-white text-[11px] font-bold tracking-wide shadow-sm">
              -{discountPct}%
            </span>
          )}
          {product.is_best_seller && (
            <span className="px-2.5 py-1 rounded-full bg-[#4A2511]/90 text-[#FFF9F0] text-[11px] font-semibold backdrop-blur-xs">
              Best Seller
            </span>
          )}
          {!product.is_best_seller && product.is_new_arrival && (
            <span className="px-2.5 py-1 rounded-full bg-white/92 text-[#4A2511] text-[11px] font-semibold border border-[#E5D5C3]">
              New
            </span>
          )}
        </div>

        {/* Out of stock overlay */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-[#FFF9F0]/70 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-[#3D1E0D] text-white text-xs font-semibold">
              Sold Out
            </span>
          </div>
        )}

        {/* Quick Add button */}
        {product.stock > 0 && (
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleQuickAdd}
            className={`absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shadow-md transition-all duration-300 cursor-pointer ${
              added
                ? 'bg-emerald-700 text-white opacity-100 translate-y-0'
                : 'bg-[#4A2511] text-[#FFF9F0] hover:bg-[#E89611] opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0'
            }`}
            aria-label={`Add ${product.name} to cart`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Add</span>
              </>
            )}
          </motion.button>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#9C7358]">
              {category?.name || 'Essentials'}
            </span>
            <div className="flex items-center gap-1 text-xs font-medium text-[#4A2511]">
              <Star className="w-3.5 h-3.5 fill-[#E89611] text-[#E89611]" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          </div>

          <Link to={`/product/${product.slug}`}>
            <h3 className="font-display text-lg font-semibold text-[#2D1508] leading-snug group-hover:text-[#E89611] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>

          {product.short_description && (
            <p className="mt-1 text-xs text-[#7A543E] line-clamp-2 leading-relaxed">
              {product.short_description}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-[#F6ECDC] flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-[#2D1508]">
              ${(product.discount_price ?? product.price).toFixed(0)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#9C7358] line-through">${product.price.toFixed(0)}</span>
            )}
          </div>

          {colorSwatches.length > 0 && (
            <div className="flex items-center gap-1.5">
              {colorSwatches.map((swatch, idx) => (
                <span
                  key={idx}
                  title={swatch.label}
                  className="w-3.5 h-3.5 rounded-full border border-[#D8C7B4]"
                  style={{ backgroundColor: swatch.colorHex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
