import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { computeUnitPrice, getDefaultVariations, useCart } from '../context/CartContext';
import { storeService } from '../services/storeService';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, reviews, getCategoryById, refreshStore } = useStore();
  const { addToCart, openCart } = useCart();

  const product = products.find((p) => p.slug === slug);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariations, setSelectedVariations] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review form
  const [revName, setRevName] = useState('');
  const [revPet, setRevPet] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedImageIdx(0);
    setQuantity(1);
    if (product) {
      setSelectedVariations(getDefaultVariations(product));
    }
  }, [slug, product?.id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#2D1508]">Product not found</h1>
        <p className="text-sm text-[#7A543E] mt-2">This item may have been removed or renamed.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A2511] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  const category = getCategoryById(product.category_id);
  const activeUnitPrice = computeUnitPrice(product, selectedVariations);
  const hasDiscount = product.discount_price !== null && product.discount_price < product.price;
  const productReviews = reviews.filter((r) => r.product_id === product.id);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product, selectedVariations, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return;
    addToCart(product, selectedVariations, quantity);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setRevSubmitting(true);
    await storeService.addReview({
      product_id: product.id,
      customer_name: revName.trim(),
      pet_name: revPet.trim() || undefined,
      rating: revRating,
      comment: revComment.trim(),
      verified_purchase: true,
    });
    await refreshStore();
    setRevName('');
    setRevPet('');
    setRevComment('');
    setRevRating(5);
    setRevSubmitting(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A543E] hover:text-[#4A2511] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Collection</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-[2rem] overflow-hidden bg-[#FAF3E8] border border-[#EFE3D3] group">
            <motion.img
              key={product.images[selectedImageIdx]}
              initial={{ opacity: 0.4, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              src={product.images[selectedImageIdx] || '/images/prod-bed.jpg'}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    selectedImageIdx === idx
                      ? 'border-[#E89611] scale-102'
                      : 'border-[#EFE3D3] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D08008]">
                {category?.name || 'Essentials'}
              </span>
              <span className="text-[#D6C2AA]">•</span>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#4A2511]">
                <Star className="w-3.5 h-3.5 fill-[#E89611] text-[#E89611]" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-[#9C7358]">({productReviews.length || product.review_count} reviews)</span>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#2D1508]">${activeUnitPrice.toFixed(2)}</span>
              {hasDiscount && (
                <span className="text-lg text-[#9C7358] line-through">${product.price.toFixed(2)}</span>
              )}
              {product.stock > 0 ? (
                <span className="ml-auto px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
                  In Stock ({product.stock} left)
                </span>
              ) : (
                <span className="ml-auto px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-semibold border border-red-200">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#5C3A21] leading-relaxed">{product.description}</p>

          {/* Variations */}
          {product.variations && product.variations.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-[#EFE3D3]">
              {product.variations.map((variation) => (
                <div key={variation.name}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#4A2511] mb-2">
                    {variation.name}:{' '}
                    <span className="font-normal text-[#7A543E]">
                      {selectedVariations[variation.name]}
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {variation.options.map((opt) => {
                      const isSelected = selectedVariations[variation.name] === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            setSelectedVariations((prev) => ({
                              ...prev,
                              [variation.name]: opt.label,
                            }))
                          }
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#4A2511] text-[#FFF9F0] border-[#4A2511] shadow-sm'
                              : 'bg-white text-[#4A2511] border-[#E2D2BF] hover:border-[#E89611]'
                          }`}
                        >
                          {opt.colorHex && (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/60"
                              style={{ backgroundColor: opt.colorHex }}
                            />
                          )}
                          <span>{opt.label}</span>
                          {opt.priceDelta ? (
                            <span className="opacity-75">
                              ({opt.priceDelta > 0 ? `+$${opt.priceDelta}` : `-$${Math.abs(opt.priceDelta)}`})
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="pt-4 space-y-3">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-[#E2D2BF] bg-white px-2 py-1.5">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#4A2511] hover:text-[#E89611] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#2D1508]">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-2 text-[#4A2511] hover:text-[#E89611] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                id="pdp-add-to-cart"
                whileTap={{ scale: 0.97 }}
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
                className={`flex-1 py-4 px-6 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${
                  addedFeedback
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#4A2511] text-[#FFF9F0] hover:bg-[#E89611]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </motion.button>
            </div>

            <button
              id="pdp-buy-now"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="w-full py-3.5 px-6 rounded-full bg-[#E89611] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#D08008] transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>Buy Now</span>
            </button>

            {addedFeedback && (
              <button
                onClick={openCart}
                className="w-full text-center text-xs font-semibold text-[#4A2511] underline hover:text-[#E89611] cursor-pointer"
              >
                View Bag &amp; Checkout
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#EFE3D3] text-xs text-[#7A543E]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#E89611]" />
              <span>Complimentary shipping $75+</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#E89611]" />
              <span>30-day happy pet guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-16 pt-14 border-t border-[#EBDCCB]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2D1508]">
              Customer Reviews ({productReviews.length})
            </h2>
            {productReviews.length === 0 ? (
              <p className="text-sm text-[#7A543E]">Be the first pet parent to review this piece!</p>
            ) : (
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-6 rounded-3xl bg-white border border-[#EFE3D3] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#E89611] text-[#E89611]" />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        Verified Buyer
                      </span>
                    </div>
                    <p className="text-sm text-[#4A2511] leading-relaxed">{rev.comment}</p>
                    <p className="text-xs font-semibold text-[#2D1508] pt-1">
                      {rev.customer_name}
                      {rev.pet_name ? <span className="text-[#9C7358] font-normal"> · {rev.pet_name}</span> : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="p-7 rounded-3xl bg-[#FAF3E8] border border-[#EBDCCB] space-y-4"
            >
              <h3 className="font-display text-xl font-semibold text-[#2D1508]">Leave a Review</h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
              <input
                type="text"
                value={revPet}
                onChange={(e) => setRevPet(e.target.value)}
                placeholder="Pet's name & breed (optional)"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#4A2511]">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= revRating ? 'fill-[#E89611] text-[#E89611]' : 'text-[#D6C2AA]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="How does your pet like it?"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="w-full py-3 rounded-full bg-[#4A2511] text-white text-sm font-semibold hover:bg-[#E89611] transition-colors cursor-pointer"
              >
                {revSubmitting ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-14 border-t border-[#EBDCCB]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2D1508] mb-8">
            Pair It With
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
