import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const ShopPage: React.FC = () => {
  const { products, categories, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCatSlug = searchParams.get('category') || 'all';
  const activeFilter = searchParams.get('filter') || 'all';

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeCatSlug !== 'all') {
      const cat = categories.find((c) => c.slug === activeCatSlug);
      if (cat) list = list.filter((p) => p.category_id === cat.id);
    }

    if (activeFilter === 'best-sellers') {
      list = list.filter((p) => p.is_best_seller);
    } else if (activeFilter === 'new-arrivals') {
      list = list.filter((p) => p.is_new_arrival);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.short_description || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.discount_price ?? a.price) - (b.discount_price ?? b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.discount_price ?? b.price) - (a.discount_price ?? a.price));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else {
      list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    }

    return list;
  }, [products, categories, activeCatSlug, activeFilter, query, sortBy]);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    next.delete('filter');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D08008] mb-2">
          Pawflect Catalog
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#2D1508]">
          {activeCatSlug === 'all'
            ? activeFilter === 'best-sellers'
              ? 'Best Sellers'
              : activeFilter === 'new-arrivals'
              ? 'New Arrivals'
              : 'All Essentials'
            : categories.find((c) => c.slug === activeCatSlug)?.name || 'Collection'}
        </h1>
      </motion.div>

      {/* Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-8 border-b border-[#EBDCCB]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCategory('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              activeCatSlug === 'all'
                ? 'bg-[#4A2511] text-[#FFF9F0]'
                : 'bg-white border border-[#E2D2BF] text-[#4A2511] hover:border-[#E89611]'
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeCatSlug === cat.slug
                  ? 'bg-[#4A2511] text-[#FFF9F0]'
                  : 'bg-white border border-[#E2D2BF] text-[#4A2511] hover:border-[#E89611]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-[#9C7358] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter products..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-[#E2D2BF] text-xs text-[#2D1508] focus:outline-none focus:border-[#E89611]"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#E2D2BF]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#7A543E]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs font-semibold text-[#4A2511] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-96 rounded-3xl bg-[#F2E6D5]/60 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-[#EFE3D3]">
          <p className="font-display text-2xl font-semibold text-[#2D1508]">No products found</p>
          <p className="text-sm text-[#7A543E] mt-2">Try clearing your search or switching categories.</p>
          <button
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-5 px-6 py-2.5 rounded-full bg-[#4A2511] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};
