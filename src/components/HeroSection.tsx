/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Sparkles, SlidersHorizontal } from 'lucide-react';

interface HeroSectionProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  totalProductsCount: number;
}

const CATEGORIES = [
  { id: 'All', label: 'All Shoes' },
  { id: 'Men', label: 'Men' },
  { id: 'Women', label: 'Women' },
  { id: 'Kids', label: 'Kids' },
  { id: 'Unisex', label: 'Unisex' },
];

export default function HeroSection({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  totalProductsCount,
}: HeroSectionProps) {
  return (
    <div id="hero-section" className="relative bg-[#F4F4F2] text-[#1A1A1A] py-12 sm:py-20 border-b border-[#1A1A1A]/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column Accent */}
          <div className="hidden lg:flex lg:col-span-3 flex-col space-y-16 border-r border-[#1A1A1A]/10 py-2 h-full min-h-[250px]">
            <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#1A1A1A]/40">ESTD 2026</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-orange-600 underline underline-offset-4">NEW ARRIVALS</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#1A1A1A]/40">WASSUP_DROP_01</span>
          </div>

          {/* Main Content Column */}
          <div className="lg:col-span-9 lg:pl-10 text-left">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600 mb-2 underline underline-offset-4">
                Featured Release
              </p>
              
              <h1 className="font-display text-5xl sm:text-7xl lg:text-[88px] font-black uppercase tracking-tighter leading-[0.85] mb-6 text-[#1A1A1A]">
                Urban<br />
                Glitch<br />
                Pro X
              </h1>

              <p className="max-w-2xl text-[#1A1A1A]/80 text-sm sm:text-base mb-10 leading-relaxed font-sans font-medium">
                Explore the premium curated footwear registry from <span className="font-bold italic">Wassup Footwears</span>. Uncompromising street performance, bold raw design lines, and ultimate concrete resilience. Choose your size and connect via WhatsApp.
              </p>
            </div>

            {/* Controls segment */}
            <div className="space-y-6 pt-8 border-t border-[#1A1A1A]/10">
              
              {/* Search Container */}
              <div className="max-w-md">
                <label htmlFor="hero-product-search" className="block text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/50 mb-2">
                  Search Footwear Registry
                </label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1A1A1A]/60" />
                  <input
                    id="hero-product-search"
                    type="text"
                    placeholder="Search model, colorway, tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] text-[#1A1A1A] placeholder-[#1A1A1A]/40 pl-11 pr-4 py-3 rounded-none text-xs uppercase tracking-widest font-bold transition-all outline-none"
                  />
                </div>
              </div>

              {/* Filters Tabs */}
              <div>
                <div className="flex items-center gap-2 mb-3 text-[#1A1A1A]/50 text-[10px] font-bold uppercase tracking-widest">
                  <SlidersHorizontal className="h-3 w-3 text-[#1A1A1A]/60" />
                  <span>REGISTRY CLASSIFICATION ({totalProductsCount} pairs listed)</span>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      id={`filter-tab-${cat.id.toLowerCase()}`}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all duration-150 border rounded-none ${
                        selectedCategory === cat.id
                          ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                          : 'bg-white text-[#1A1A1A] border-[#1A1A1A]/10 hover:border-[#1A1A1A]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
