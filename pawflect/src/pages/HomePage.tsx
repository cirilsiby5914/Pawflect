import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check, Copy, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const HomePage: React.FC = () => {
  const { products, categories, reviews, siteSettings, loading } = useStore();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);

  const [copiedCode, setCopiedCode] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(siteSettings.offer_banner_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <div className="overflow-hidden">
      {/* 1. HERO SECTION WITH SUBTLE PARALLAX */}
      <section
        ref={heroRef}
        className="relative bg-[#FAF3E8] border-b border-[#EBDCCB] overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              style={{ y: heroTextY }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6 z-10"
            >
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#D08008]">
                {siteSettings.hero_badge}
              </span>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#2D1508] leading-[1.08] tracking-tight">
                {siteSettings.hero_title}
              </h1>

              <p className="text-base sm:text-lg text-[#6B4834] leading-relaxed max-w-xl">
                {siteSettings.hero_subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  id="hero-cta-btn"
                  to="/shop"
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#4A2511] text-[#FFF9F0] font-semibold text-sm hover:bg-[#E89611] transition-all duration-300 shadow-[0_10px_25px_rgba(74,37,17,0.18)] hover:shadow-[0_12px_28px_rgba(232,150,17,0.3)] hover:-translate-y-0.5"
                >
                  <span>{siteSettings.hero_cta_text}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/shop?filter=best-sellers"
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white text-[#4A2511] border border-[#E2D2BF] font-semibold text-sm hover:border-[#E89611] hover:text-[#D08008] transition-colors"
                >
                  <span>Shop Best Sellers</span>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-medium text-[#7A543E]">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#E89611]" />
                  <span>Free Shipping $75+</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#E89611]" />
                  <span>Vet-Approved Materials</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#E89611]" />
                  <span>30-Day Comfort Trial</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-[2rem] overflow-hidden shadow-[0_24px_60px_rgba(45,21,8,0.14)] border border-[#EBDCCB] aspect-[4/3] lg:aspect-[16/12]">
                <motion.img
                  style={{ y: heroImageY }}
                  src={siteSettings.hero_image_url || '/images/hero-pet-duo.jpg'}
                  alt="Golden retriever and tabby cat relaxing on cream sofa"
                  className="w-full h-[114%] -mt-[7%] object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D08008] mb-2">
              Browse by Space
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A2511] hover:text-[#E89611] transition-colors"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group block relative rounded-3xl overflow-hidden bg-white border border-[#EFE3D3] shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF3E8]">
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-semibold text-[#2D1508] group-hover:text-[#E89611] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#7A543E] mt-1 line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="bg-[#FAF3E8]/70 border-y border-[#EFE3D3] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D08008] mb-2">
                Curated Highlights
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
                Featured Essentials
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A2511] hover:text-[#E89611] transition-colors"
            >
              <span>Shop All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-96 rounded-3xl bg-[#F2E6D5]/70 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SPECIAL OFFER / DISCOUNT BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-[2.25rem] bg-[#4A2511] text-[#FFF9F0] p-8 sm:p-12 lg:p-14 overflow-hidden shadow-[0_20px_50px_rgba(45,21,8,0.18)]"
        >
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#FDE8C4]">
                Limited Seasonal Offer
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                {siteSettings.offer_banner_title}
              </h2>
              <p className="text-sm sm:text-base text-[#E6D6C3] leading-relaxed">
                {siteSettings.offer_banner_subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={handleCopyCode}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#2D1508] border border-[#7A543E] text-[#FDE8C4] text-sm font-semibold hover:border-[#E89611] transition-colors cursor-pointer"
              >
                <span>Code: {siteSettings.offer_banner_code}</span>
                {copiedCode ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#E89611] text-white text-sm font-semibold hover:bg-[#D08008] transition-colors shadow-md"
              >
                <span>Redeem Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5. BEST SELLERS */}
      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D08008] mb-2">
                Community Favorites
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
                Best-Selling Pieces
              </h2>
            </div>
            <Link
              to="/shop?filter=best-sellers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A2511] hover:text-[#E89611] transition-colors"
            >
              <span>See All Best Sellers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* 6. NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D08008] mb-2">
                Just Landed
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/shop?filter=new-arrivals"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A2511] hover:text-[#E89611] transition-colors"
            >
              <span>Explore New Drops</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* 7. CUSTOMER REVIEWS & TESTIMONIALS */}
      <section className="bg-[#FAF3E8] border-y border-[#EFE3D3] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D08008] mb-2">
              Loved By Pets &amp; Humans
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
              Stories From Our Pack
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev, idx) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-white rounded-3xl p-7 border border-[#EFE3D3] shadow-xs flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#E89611] text-[#E89611]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#4A2511] leading-relaxed">“{rev.comment}”</p>
                </div>
                <div className="pt-4 border-t border-[#F6ECDC]">
                  <p className="text-sm font-semibold text-[#2D1508]">{rev.customer_name}</p>
                  {rev.pet_name && <p className="text-xs text-[#9C7358]">{rev.pet_name}</p>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-[2.25rem] p-8 sm:p-12 border border-[#EFE3D3] shadow-[0_12px_40px_rgba(74,37,17,0.06)]"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D1508]">
            {siteSettings.newsletter_title}
          </h2>
          <p className="text-sm sm:text-base text-[#7A543E] mt-3 max-w-lg mx-auto">
            {siteSettings.newsletter_subtitle}
          </p>

          {newsletterSubscribed ? (
            <div className="mt-7 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-sm font-semibold">
              <Check className="w-4 h-4" />
              <span>Welcome to the pack! Use code PAWFLECT15 at checkout.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-7 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-5 py-3.5 rounded-full bg-[#FAF3E8] border border-[#E2D2BF] text-sm text-[#2D1508] placeholder:text-[#9C7358] focus:outline-none focus:border-[#E89611]"
              />
              <button
                type="submit"
                className="px-7 py-3.5 rounded-full bg-[#4A2511] text-[#FFF9F0] text-sm font-semibold hover:bg-[#E89611] transition-colors cursor-pointer shrink-0"
              >
                Subscribe
              </button>
            </form>
          )}
        </motion.div>
      </section>
    </div>
  );
};
