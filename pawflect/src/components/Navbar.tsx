import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { siteSettings, products } = useStore();
  const { itemCount, openCart, cartPulseKey } = useCart();
  const { isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const searchResults = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  return (
    <>
      {siteSettings.promo_banner_active && (
        <div className="bg-[#3D1E0D] text-[#FFF9F0] text-xs sm:text-sm py-2 px-4 text-center font-medium tracking-wide">
          {siteSettings.promo_banner_text}
        </div>
      )}

      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FFF9F0]/92 backdrop-blur-md shadow-[0_6px_28px_rgba(61,30,13,0.07)] border-b border-[#EBDCCB]'
            : 'bg-[#FFF9F0]/80 backdrop-blur-sm border-b border-[#EBDCCB]/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <button
            id="mobile-menu-toggle"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full text-[#3D1E0D] hover:bg-[#F2E6D5] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/logo.png"
              alt="Pawflect"
              className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A2511]">
            <Link
              to="/shop"
              className="hover:text-[#E89611] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-0.5 after:bg-[#E89611] after:transition-all after:duration-300"
            >
              Shop All
            </Link>
            <Link
              to="/shop?category=beds-loungers"
              className="hover:text-[#E89611] transition-colors py-1"
            >
              Beds &amp; Loungers
            </Link>
            <Link
              to="/shop?category=dining-bowls"
              className="hover:text-[#E89611] transition-colors py-1"
            >
              Dining
            </Link>
            <Link
              to="/shop?category=walk-travel"
              className="hover:text-[#E89611] transition-colors py-1"
            >
              Walk &amp; Travel
            </Link>
            <Link
              to="/shop?category=grooming-play"
              className="hover:text-[#E89611] transition-colors py-1"
            >
              Grooming &amp; Play
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="nav-search-btn"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2.5 rounded-full text-[#4A2511] hover:bg-[#F2E6D5] transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              id="nav-admin-link"
              to="/admin"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                isAdmin
                  ? 'bg-[#4A2511] text-[#FFF9F0] shadow-sm'
                  : 'bg-[#F2E6D5] text-[#4A2511] hover:bg-[#E89611] hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isAdmin ? 'Admin Studio' : 'Admin'}</span>
            </Link>

            <motion.button
              id="nav-cart-btn"
              key={cartPulseKey}
              initial={cartPulseKey > 0 ? { scale: 1.2 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={openCart}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#4A2511] text-[#FFF9F0] hover:bg-[#2D1508] transition-colors shadow-sm cursor-pointer"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#FDE8C4]" />
              <span className="text-xs font-semibold hidden sm:inline">Cart</span>
              <AnimatePresence mode="popLayout">
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#E89611] text-white text-[11px] font-bold"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[#EBDCCB] bg-[#FFF9F0] overflow-hidden"
            >
              <div className="max-w-3xl mx-auto px-4 py-4">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-[#7A543E] absolute left-4" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search orthopedic beds, ceramic bowls, leather collars..."
                    className="w-full pl-11 pr-10 py-3 rounded-full bg-white border border-[#E2D2BF] text-sm text-[#3D1E0D] placeholder:text-[#A58975] focus:outline-none focus:border-[#E89611]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 text-[#7A543E] hover:text-[#3D1E0D]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {searchResults.length > 0 && (
                  <div className="mt-3 bg-white rounded-2xl border border-[#EBDCCB] divide-y divide-[#F6ECDC] shadow-lg overflow-hidden">
                    {searchResults.map((prod) => (
                      <button
                        key={prod.id}
                        onClick={() => navigate(`/product/${prod.slug}`)}
                        className="w-full flex items-center gap-3 p-3 hover:bg-[#FAF3E8] transition-colors text-left"
                      >
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="w-12 h-12 rounded-xl object-cover bg-[#FAF3E8]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#3D1E0D] truncate">{prod.name}</p>
                          <p className="text-xs text-[#7A543E] truncate">{prod.short_description}</p>
                        </div>
                        <span className="text-sm font-bold text-[#4A2511]">
                          ${prod.discount_price ?? prod.price}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-[#EBDCCB] bg-[#FFF9F0] overflow-hidden"
            >
              <nav className="flex flex-col px-6 py-4 gap-3 text-sm font-medium text-[#4A2511]">
                <Link to="/shop" className="py-2 border-b border-[#F2E6D5]">
                  Shop All
                </Link>
                <Link to="/shop?category=beds-loungers" className="py-2 border-b border-[#F2E6D5]">
                  Beds &amp; Loungers
                </Link>
                <Link to="/shop?category=dining-bowls" className="py-2 border-b border-[#F2E6D5]">
                  Dining &amp; Bowls
                </Link>
                <Link to="/shop?category=walk-travel" className="py-2 border-b border-[#F2E6D5]">
                  Walk &amp; Travel
                </Link>
                <Link to="/shop?category=grooming-play" className="py-2 border-b border-[#F2E6D5]">
                  Grooming &amp; Play
                </Link>
                <Link
                  to="/admin"
                  className="mt-2 inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#4A2511] text-[#FFF9F0] font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
