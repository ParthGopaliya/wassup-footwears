/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingBag, Instagram, Facebook, Phone, MapPin, ArrowUp, MessageSquare } from 'lucide-react';
import { StoreSettings } from '../types';

interface FooterProps {
  settings: StoreSettings;
  onScrollToProducts: () => void;
}

export default function Footer({
  settings,
  onScrollToProducts,
}: FooterProps) {
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="app-footer" className="bg-[#1A1A1A] text-[#F4F4F2]/80 pt-16 pb-8 border-t border-[#1A1A1A]/20 relative">
      {/* Scroll to Top floating hook */}
      <button
        onClick={handleScrollToTop}
        className="absolute top-0 right-8 -translate-y-1/2 bg-[#F4F4F2] text-[#1A1A1A] border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white hover:border-[#F4F4F2]/30 active:scale-95 p-3 rounded-none shadow-sm transition-all z-20 group"
        title="Scroll to Top"
      >
        <ArrowUp className="h-4 w-4 group-hover:-translate-y-0.5 transition-transform" />
      </button>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* Col 1: Store Intro */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <span className="font-display text-2xl font-black italic tracking-tighter text-[#F4F4F2] leading-none">
                  WASSUP
                </span>
                <span className="text-[9px] font-sans font-bold tracking-[0.25em] text-orange-600 uppercase leading-none mt-1">
                  Footwear Collective
                </span>
              </div>
            </div>
            
            <p className="text-xs text-[#F4F4F2]/70 leading-relaxed max-w-sm">
              We design streetwear classics and modern casual trainers for sneakerheads, adventurers, and everyday style-seekers. Browse our live catalog, pick your size, and chat with us instantly on WhatsApp.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-2 pt-2">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-transparent border border-[#F4F4F2]/20 hover:border-white text-[#F4F4F2]/70 hover:text-white px-3 py-1.5 rounded-none text-[10px] uppercase font-bold tracking-widest transition-all"
                  title="Follow us on Instagram"
                >
                  Instagram
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-transparent border border-[#F4F4F2]/20 hover:border-white text-[#F4F4F2]/70 hover:text-white px-3 py-1.5 rounded-none text-[10px] uppercase font-bold tracking-widest transition-all"
                  title="Like us on Facebook"
                >
                  Facebook
                </a>
              )}
              <a
                href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9+]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] text-white px-3 py-1.5 rounded-none text-[10px] uppercase font-bold tracking-widest transition-all"
                title="Chat on WhatsApp"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Col 2: Fast Navigation */}
          <div className="space-y-4">
            <h4 className="font-sans text-xs font-bold tracking-widest text-[#F4F4F2] uppercase">
              Brand Directory
            </h4>
            <ul className="space-y-2 text-xs font-medium text-[#F4F4F2]/70">
              <li>
                <button
                  onClick={onScrollToProducts}
                  className="hover:text-white hover:line-through decoration-1 transition-all block text-left"
                >
                  Trending Sneaker Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={onScrollToProducts}
                  className="hover:text-white hover:line-through decoration-1 transition-all block text-left"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9+]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:line-through decoration-1 transition-all block"
                >
                  Track Size Exchange Policy
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9+]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:line-through decoration-1 transition-all block"
                >
                  Special Orders / Collaborations
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact & Storefront Address */}
          <div className="space-y-4">
            <h4 className="font-sans text-xs font-bold tracking-widest text-[#F4F4F2] uppercase">
              Connect With Us
            </h4>
            <div className="space-y-3 text-xs text-[#F4F4F2]/70 font-medium">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-orange-600 shrink-0 mt-0.5" />
                <span>
                  {settings.address || '123 Sneaker Lane, Style Hub, India'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#25D366] shrink-0" />
                <a 
                  href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9+]/g, '')}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors font-mono font-bold"
                >
                  {settings.whatsappNumber}
                </a>
              </div>
              <div className="bg-[#E8E8E6]/5 p-4 rounded-none border border-[#F4F4F2]/10 text-[10px] uppercase tracking-wider leading-relaxed">
                <span className="font-bold text-[#F4F4F2] block mb-1">Instant Response Registry:</span>
                Sizing confirmation, raw sneaker close-up video streams, and specific colorway catalogs are processed instantly on chat.
              </div>
            </div>
          </div>

        </div>

        {/* Lower row: Copyright and status */}
        <div className="border-t border-[#F4F4F2]/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[9px] uppercase tracking-[0.2em] text-[#F4F4F2]/40 font-bold">
          <p>© 2026 {settings.storeName || 'Wassup Footwears'}. All Rights Reserved.</p>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#25D366] rounded-full animate-pulse"></span>
            <span className="font-mono">WhatsApp Registry Registry Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
