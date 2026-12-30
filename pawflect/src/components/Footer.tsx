import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, MapPin, Phone } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#2D1508] text-[#F6ECDC] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#4A2511]">
          {/* Brand */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 bg-[#FFF9F0] px-3.5 py-2 rounded-2xl">
              <img src="/logo.png" alt="Pawflect" className="h-10 w-auto object-contain" />
            </div>
            <p className="text-sm text-[#D6C2AA] leading-relaxed">
              Thoughtfully crafted beds, diningware, and everyday travel gear for beloved dogs and cats.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Pawflect Instagram"
                className="w-9 h-9 rounded-full bg-[#4A2511] flex items-center justify-center hover:bg-[#E89611] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="mailto:hello@pawflect.com"
                aria-label="Email Pawflect"
                className="w-9 h-9 rounded-full bg-[#4A2511] flex items-center justify-center hover:bg-[#E89611] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-display text-base font-semibold text-white mb-4">Collection</h4>
            <ul className="space-y-2.5 text-sm text-[#D6C2AA]">
              <li>
                <Link to="/shop" className="hover:text-[#E89611] transition-colors">
                  All Essentials
                </Link>
              </li>
              <li>
                <Link to="/shop?category=beds-loungers" className="hover:text-[#E89611] transition-colors">
                  Beds &amp; Loungers
                </Link>
              </li>
              <li>
                <Link to="/shop?category=dining-bowls" className="hover:text-[#E89611] transition-colors">
                  Dining &amp; Bowls
                </Link>
              </li>
              <li>
                <Link to="/shop?category=walk-travel" className="hover:text-[#E89611] transition-colors">
                  Walk &amp; Travel
                </Link>
              </li>
              <li>
                <Link to="/shop?category=grooming-play" className="hover:text-[#E89611] transition-colors">
                  Grooming &amp; Play
                </Link>
              </li>
            </ul>
          </div>

          {/* Care */}
          <div>
            <h4 className="font-display text-base font-semibold text-white mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-sm text-[#D6C2AA]">
              <li>
                <Link to="/shop" className="hover:text-[#E89611] transition-colors">
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#E89611] transition-colors">
                  Sizing &amp; Fit Guide
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#E89611] transition-colors">
                  Store Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-base font-semibold text-white mb-4">Studio</h4>
            <ul className="space-y-3 text-sm text-[#D6C2AA]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E89611] shrink-0 mt-0.5" />
                <span>412 Hayes Street, San Francisco, CA</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E89611] shrink-0" />
                <span>+1 (415) 890-4420</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E89611] shrink-0" />
                <span>hello@pawflect.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A58975]">
          <p>© {new Date().getFullYear()} Pawflect Studio. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-[#E89611] fill-[#E89611]" /> for dogs &amp; cats
          </p>
        </div>
      </div>
    </footer>
  );
};
