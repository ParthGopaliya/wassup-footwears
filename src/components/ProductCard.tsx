/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Phone, Check, ShoppingBag, Eye } from 'lucide-react';
import { Product, StoreSettings } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  settings: StoreSettings;
  onViewDetails: (product: Product) => void;
}

export default function ProductCard({
  product,
  settings,
  onViewDetails,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] || '');

  // Handle WhatsApp Link formulation
  const handleInquiry = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening details modal when clicking action buttons

    if (!selectedSize) {
      alert('Please select a size first!');
      return;
    }

    // Determine the absolute image URL
    let absoluteImage = product.image;
    if (product.image.startsWith('/uploads')) {
      absoluteImage = `${window.location.origin}${product.image}`;
    }

    // Replace templates in settings.welcomeMessage
    let text = settings.welcomeMessage
      .replace('{productName}', product.name)
      .replace('{selectedSize}', selectedSize)
      .replace('{selectedColor}', selectedColor || 'Default')
      .replace('{productImage}', absoluteImage);

    // Also append direct link for easy context
    text += `\n\nProduct Catalog Link: ${window.location.origin}/?product=${product.id}`;

    const encodedText = encodeURIComponent(text);
    const cleanNumber = settings.whatsappNumber.replace(/[^0-9+]/g, '');
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const getStockBadge = (status: string) => {
    switch (status) {
      case 'In Stock':
        return <span className="bg-white border border-[#1A1A1A]/15 text-[#1A1A1A] text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">In Stock</span>;
      case 'Low Stock':
        return <span className="bg-white border border-orange-500/25 text-orange-600 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">Low Stock</span>;
      default:
        return <span className="bg-white border border-red-500/15 text-red-600 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none opacity-60">Out of Stock</span>;
    }
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      className="group relative bg-white border border-[#1A1A1A]/10 rounded-none p-5 flex flex-col justify-between transition-all duration-300 hover:border-[#1A1A1A] hover:shadow-sm cursor-pointer"
      onClick={() => onViewDetails(product)}
    >
      {/* Upper part with image and badges */}
      <div>
        <div className="relative aspect-square w-full rounded-none bg-[#E8E8E6] overflow-hidden mb-4 border border-[#1A1A1A]/5 flex items-center justify-center">
          <img
            id={`product-img-${product.id}`}
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-102"
            onError={(e) => {
              // fallback image in case of load failure
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600';
            }}
          />
          
          {/* Quick Category and Stock tags */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            <span className="bg-[#1A1A1A] text-white text-[8px] font-sans font-bold tracking-[0.2em] uppercase px-2 py-0.5 rounded-none">
              {product.category}
            </span>
            {getStockBadge(product.stockStatus)}
          </div>

          {/* Quick view hover button overlay */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              id={`quick-view-btn-${product.id}`}
              className="bg-white border border-[#1A1A1A] text-[#1A1A1A] font-bold px-4 py-2.5 rounded-none text-[10px] uppercase tracking-widest flex items-center gap-1.5 shadow-sm transform translate-y-1 group-hover:translate-y-0 transition-all duration-300"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(product);
              }}
            >
              <Eye className="h-3.5 w-3.5" />
              Quick View
            </button>
          </div>
        </div>

        {/* Name and Price */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-display text-lg font-black uppercase text-[#1A1A1A] tracking-tight leading-none group-hover:underline transition-colors">
            {product.name}
          </h3>
          <span className="text-[#1A1A1A] font-sans font-light italic text-xl whitespace-nowrap">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Short description limit */}
        <p className="text-[#1A1A1A]/70 text-xs mb-4 leading-relaxed font-medium">
          {product.description || 'Premium comfort footwear designed for everyday lifestyle with high-quality components.'}
        </p>
      </div>

      {/* Selectors and Action Buttons */}
      <div className="mt-auto space-y-4 pt-4 border-t border-[#1A1A1A]/10">
        {/* Colors selector (if variants available) */}
        {product.colors && product.colors.length > 0 && (
          <div className="space-y-1">
            <span className="text-[9px] font-sans font-bold text-[#1A1A1A]/40 uppercase tracking-widest block">
              Color Registry
            </span>
            <div className="flex flex-wrap gap-1">
              {product.colors.map((color) => (
                <button
                  key={color}
                  id={`color-btn-${product.id}-${color.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedColor(color);
                  }}
                  className={`text-[9px] px-2.5 py-1 rounded-none font-bold uppercase tracking-wider border transition-all ${
                    selectedColor === color
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-white text-[#1A1A1A] border-[#1A1A1A]/10 hover:border-[#1A1A1A]'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sizing selector */}
        <div className="space-y-1">
          <span className="text-[9px] font-sans font-bold text-[#1A1A1A]/40 uppercase tracking-widest block">
            Select Size (UK)
          </span>
          <div className="flex flex-wrap gap-1">
            {product.sizes.map((size) => (
              <button
                key={size}
                id={`size-btn-${product.id}-${size.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(size);
                }}
                className={`text-xs w-9 h-9 rounded-none font-bold border flex items-center justify-center transition-all ${
                  selectedSize === size
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] scale-[1.03]'
                    : 'bg-white text-[#1A1A1A] border-[#1A1A1A]/10 hover:border-[#1A1A1A]'
                }`}
              >
                {size.replace('UK ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Raise Query Action Button */}
        <button
          id={`inquire-btn-${product.id}`}
          onClick={handleInquiry}
          disabled={product.stockStatus === 'Out of Stock'}
          className={`w-full font-bold py-3 rounded-none text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
            product.stockStatus === 'Out of Stock'
              ? 'bg-white border border-[#1A1A1A]/10 text-[#1A1A1A]/30 cursor-not-allowed'
              : 'bg-[#25D366] text-white hover:bg-[#20ba59] active:scale-[0.99]'
          }`}
        >
          <Phone className="h-3.5 w-3.5" />
          <span>Inquire via WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
