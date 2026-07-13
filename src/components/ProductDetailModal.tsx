/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Phone, ShieldCheck, Truck, RefreshCw, Star } from 'lucide-react';
import { Product, StoreSettings } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
}

export default function ProductDetailModal({
  product,
  settings,
  onClose,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || '');
      setSelectedColor(product.colors[0] || '');
    }
  }, [product]);

  if (!product) return null;

  // Handle WhatsApp message redirection
  const handleInquiry = () => {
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

    // Direct link to open detail view back
    text += `\n\nProduct Catalog Link: ${window.location.origin}/?product=${product.id}`;

    const encodedText = encodeURIComponent(text);
    const cleanNumber = settings.whatsappNumber.replace(/[^0-9+]/g, '');
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const getStockBadge = (status: string) => {
    switch (status) {
      case 'In Stock':
        return <span className="bg-white border border-[#1A1A1A]/15 text-[#1A1A1A] text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none">In Stock</span>;
      case 'Low Stock':
        return <span className="bg-white border border-orange-500/25 text-orange-600 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none">Low Stock</span>;
      default:
        return <span className="bg-white border border-red-500/15 text-red-600 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none opacity-60">Out of Stock</span>;
    }
  };

  return (
    <div id="product-detail-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm overflow-y-auto">
      <div 
        id="product-detail-modal-content"
        className="relative bg-[#F4F4F2] w-full max-w-4xl rounded-none overflow-hidden shadow-2xl flex flex-col md:flex-row border-8 border-white animate-in fade-in zoom-in-95 duration-200 max-h-[95vh] md:max-h-none overflow-y-auto md:overflow-visible"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="close-detail-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white text-[#1A1A1A] p-2 rounded-none border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Product Images Segment */}
        <div className="w-full md:w-1/2 bg-[#E8E8E6] p-6 md:p-10 flex items-center justify-center relative border-b md:border-b-0 md:border-r border-[#1A1A1A]/10">
          <div className="relative aspect-square w-full max-w-sm flex items-center justify-center">
            <img
              id="detail-modal-main-img"
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-none shadow-sm border border-[#1A1A1A]/10"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600';
              }}
            />
          </div>
          {/* Subtle logo stamp */}
          <span className="absolute bottom-4 left-6 text-[8px] font-sans font-extrabold text-[#1A1A1A]/35 tracking-[0.3em] uppercase">
            WASSUP PREMIUM REGISTRY
          </span>
        </div>

        {/* Product Details Segment */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col justify-between overflow-y-auto max-h-[60vh] md:max-h-[85vh]">
          <div>
            {/* Header / Category / Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="bg-[#1A1A1A] text-white text-[9px] font-sans font-bold tracking-[0.2em] uppercase px-2.5 py-1 rounded-none">
                {product.category}
              </span>
              {getStockBadge(product.stockStatus)}
              <div className="flex items-center gap-0.5 ml-auto text-orange-600">
                <Star className="h-3.5 w-3.5 fill-orange-600" />
                <Star className="h-3.5 w-3.5 fill-orange-600" />
                <Star className="h-3.5 w-3.5 fill-orange-600" />
                <Star className="h-3.5 w-3.5 fill-orange-600" />
                <Star className="h-3.5 w-3.5 fill-orange-600" />
                <span className="text-[#1A1A1A] text-[10px] font-bold ml-1">5.0</span>
              </div>
            </div>

            {/* Product Title */}
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-black uppercase text-[#1A1A1A] tracking-tighter leading-none mb-3">
              {product.name}
            </h2>

            {/* Product Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-[#1A1A1A] font-sans font-light italic text-3xl md:text-4xl leading-none">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <span className="text-[#1A1A1A]/40 text-sm line-through leading-none font-medium">
                ₹{(product.price * 1.3).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
              <span className="text-orange-600 text-[10px] font-bold bg-[#E8E8E6] border border-[#1A1A1A]/5 px-2 py-0.5 rounded-none tracking-widest uppercase">
                30% OFF
              </span>
            </div>

            {/* Description */}
            <div className="space-y-1 mb-6">
              <span className="text-[10px] font-sans font-bold text-[#1A1A1A]/40 uppercase tracking-widest block">
                Registry Details
              </span>
              <p className="text-[#1A1A1A]/80 text-sm leading-relaxed font-medium">
                {product.description || 'Elevate your daily hustle with Wassup Footwears premium kicks. Expertly engineered for streetwear enthusiasts who refuse to sacrifice comfort for style.'}
              </p>
            </div>

            {/* Colors Option Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-1.5 mb-6">
                <span className="text-[10px] font-sans font-bold text-[#1A1A1A]/40 uppercase tracking-widest block">
                  Color Variant
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      id={`detail-color-btn-${color.replace(/\s+/g, '-').toLowerCase()}`}
                      onClick={() => setSelectedColor(color)}
                      className={`text-[10px] px-3.5 py-1.5 rounded-none font-bold uppercase tracking-wider border transition-all ${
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

            {/* Sizing Grid Option Selection */}
            <div className="space-y-1.5 mb-8">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-sans font-bold text-[#1A1A1A]/40 uppercase tracking-widest">
                  Select Size (UK / India)
                </span>
                <span className="text-[10px] font-bold text-[#1A1A1A] underline underline-offset-2 hover:line-through cursor-pointer uppercase tracking-widest">
                  Size Chart
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    id={`detail-size-btn-${size.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 rounded-none font-bold border flex items-center justify-center text-xs transition-all ${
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
          </div>

          {/* Action CTAs and trust stamps */}
          <div className="space-y-6 pt-6 border-t border-[#1A1A1A]/10">
            {/* Primary Chat Link */}
            <button
              id="detail-modal-wa-submit-btn"
              onClick={handleInquiry}
              disabled={product.stockStatus === 'Out of Stock'}
              className={`w-full font-bold py-4 rounded-none flex items-center justify-center gap-2.5 transition-all text-xs uppercase tracking-widest ${
                product.stockStatus === 'Out of Stock'
                  ? 'bg-white border border-[#1A1A1A]/10 text-[#1A1A1A]/30 cursor-not-allowed'
                  : 'bg-[#25D366] text-white hover:bg-[#20ba59] active:scale-99'
              }`}
            >
              <Phone className="h-4 w-4" />
              <span>Inquire via WhatsApp</span>
            </button>

            {/* Quick Trust Badges */}
            <div className="grid grid-cols-3 gap-2 text-[8px] text-[#1A1A1A]/60 font-bold uppercase tracking-wider text-center">
              <div className="flex flex-col items-center gap-1.5 p-3 bg-[#E8E8E6] border border-[#1A1A1A]/5 rounded-none">
                <ShieldCheck className="h-4 w-4 text-[#1A1A1A]/80" />
                <span>100% Original Brand</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-3 bg-[#E8E8E6] border border-[#1A1A1A]/5 rounded-none">
                <Truck className="h-4 w-4 text-[#1A1A1A]/80" />
                <span>Quick WA Ordering</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-3 bg-[#E8E8E6] border border-[#1A1A1A]/5 rounded-none">
                <RefreshCw className="h-4 w-4 text-[#1A1A1A]/80" />
                <span>Size Exchange</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
