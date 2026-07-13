/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, Lock, Plus, Trash2, Edit, Save, Upload, Settings, 
  CheckCircle, AlertCircle, RefreshCw, FileText, Phone 
} from 'lucide-react';
import { Product, StoreSettings } from '../types';
import { isSupabaseConfigured, uploadToSupabaseStorage } from '../lib/supabase';

interface AdminPanelProps {
  settings: StoreSettings;
  onUpdateSettings: (settings: StoreSettings) => Promise<boolean>;
  products: Product[];
  onCreateProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<boolean>;
  onUpdateProduct: (id: string, product: Partial<Product>) => Promise<boolean>;
  onDeleteProduct: (id: string) => Promise<boolean>;
  onClose: () => void;
  token: string | null;
  onLogin: (password: string) => Promise<boolean>;
  loginError: string | null;
}

export default function AdminPanel({
  settings,
  onUpdateSettings,
  products,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onClose,
  token,
  onLogin,
  loginError,
}: AdminPanelProps) {
  // Login State
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Tab State: 'products' | 'add-product' | 'settings'
  const [activeTab, setActiveTab] = useState<'products' | 'add-product' | 'settings'>('products');

  // Form States - Product
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategory, setProdCategory] = useState<'Men' | 'Women' | 'Kids' | 'Unisex'>('Men');
  const [prodStockStatus, setProdStockStatus] = useState<'In Stock' | 'Low Stock' | 'Out of Stock'>('In Stock');
  const [prodDescription, setProdDescription] = useState('');
  const [prodSizes, setProdSizes] = useState<string[]>(['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10']);
  const [prodColors, setProdColors] = useState<string[]>(['Black', 'White']);
  const [prodImage, setProdImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Form States - Settings
  const [setStoreName, setSetStoreName] = useState(settings.storeName);
  const [setWhatsappNumber, setSetWhatsappNumber] = useState(settings.whatsappNumber);
  const [setWelcomeMessage, setSetWelcomeMessage] = useState(settings.welcomeMessage);
  const [setAddress, setSetAddress] = useState(settings.address);
  const [setInstagramUrl, setSetInstagramUrl] = useState(settings.instagramUrl || '');
  const [setFacebookUrl, setSetFacebookUrl] = useState(settings.facebookUrl || '');

  // Operation feedback states
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Sync state when settings load
  useEffect(() => {
    setSetStoreName(settings.storeName);
    setSetWhatsappNumber(settings.whatsappNumber);
    setSetWelcomeMessage(settings.welcomeMessage);
    setSetAddress(settings.address);
    setSetInstagramUrl(settings.instagramUrl || '');
    setSetFacebookUrl(settings.facebookUrl || '');
  }, [settings]);

  // Reset Product form
  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdPrice('');
    setProdCategory('Men');
    setProdStockStatus('In Stock');
    setProdDescription('');
    setProdSizes(['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10']);
    setProdColors(['Black', 'White']);
    setProdImage('');
    setFeedback(null);
  };

  // Handle Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setIsLoggingIn(true);
    const success = await onLogin(password);
    setIsLoggingIn(false);
    if (success) {
      setPassword('');
    }
  };

  // Convert uploaded image file to server file via /api/upload or Supabase Storage
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFeedback(null);

    if (isSupabaseConfigured) {
      try {
        const publicUrl = await uploadToSupabaseStorage(file);
        setProdImage(publicUrl);
        setFeedback({ type: 'success', message: 'Image uploaded successfully to Supabase Storage!' });
      } catch (err: any) {
        setFeedback({ type: 'error', message: `Supabase Storage upload error: ${err.message}` });
      } finally {
        setIsUploading(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              filename: file.name,
              base64Data,
            }),
          });

          const data = await response.json();
          if (response.ok && data.url) {
            setProdImage(data.url);
            setFeedback({ type: 'success', message: 'Image uploaded successfully to server!' });
          } else {
            setFeedback({ type: 'error', message: data.error || 'Failed to upload image' });
          }
        } catch (err: any) {
          setFeedback({ type: 'error', message: `Server upload error: ${err.message}` });
        } finally {
          setIsUploading(false);
        }
      };

      reader.readAsDataURL(file);
    }
  };

  // Handle Product Save (Create or Update)
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodImage) {
      setFeedback({ type: 'error', message: 'Please fill out name, price, and provide an image!' });
      return;
    }

    const payload = {
      name: prodName,
      price: Number(prodPrice),
      image: prodImage,
      sizes: prodSizes,
      description: prodDescription,
      colors: prodColors,
      stockStatus: prodStockStatus,
      category: prodCategory,
    };

    let success = false;
    if (editingProductId) {
      success = await onUpdateProduct(editingProductId, payload);
    } else {
      success = await onCreateProduct(payload);
    }

    if (success) {
      setFeedback({
        type: 'success',
        message: editingProductId ? 'Product updated successfully!' : 'New product listed successfully!',
      });
      setTimeout(() => {
        resetProductForm();
        setActiveTab('products');
      }, 1500);
    } else {
      setFeedback({ type: 'error', message: 'Failed to save product in catalog. Check your inputs.' });
    }
  };

  // Prepare product for editing
  const handleEditProductClick = (product: Product) => {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdPrice(product.price.toString());
    setProdCategory(product.category);
    setProdStockStatus(product.stockStatus);
    setProdDescription(product.description || '');
    setProdSizes(product.sizes);
    setProdColors(product.colors || []);
    setProdImage(product.image);
    setActiveTab('add-product');
  };

  // Delete product with confirmation
  const handleDeleteProductClick = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove "${name}" from the Wassup catalog?`)) {
      const success = await onDeleteProduct(id);
      if (success) {
        setFeedback({ type: 'success', message: 'Product removed from catalog!' });
        setTimeout(() => setFeedback(null), 3000);
      } else {
        setFeedback({ type: 'error', message: 'Failed to delete product.' });
      }
    }
  };

  // Handle Settings Save
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setStoreName || !setWhatsappNumber) {
      setFeedback({ type: 'error', message: 'Store Name and WhatsApp Number are required!' });
      return;
    }

    const success = await onUpdateSettings({
      storeName: setStoreName,
      whatsappNumber: setWhatsappNumber,
      welcomeMessage: setWelcomeMessage,
      address: setAddress,
      instagramUrl: setInstagramUrl,
      facebookUrl: setFacebookUrl,
    });

    if (success) {
      setFeedback({ type: 'success', message: 'Settings updated successfully!' });
      setTimeout(() => setFeedback(null), 3000);
    } else {
      setFeedback({ type: 'error', message: 'Failed to update store settings.' });
    }
  };

  // Helper arrays for Sizes and Colors tags builders
  const AVAILABLE_SIZES = ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12'];
  const COMMON_COLORS = ['Black', 'White', 'Red', 'Blue', 'Grey', 'Yellow', 'Pink', 'Tan', 'Green'];

  const toggleSizeSelection = (size: string) => {
    if (prodSizes.includes(size)) {
      setProdSizes(prodSizes.filter(s => s !== size));
    } else {
      setProdSizes([...prodSizes, size].sort());
    }
  };

  const toggleColorSelection = (color: string) => {
    if (prodColors.includes(color)) {
      setProdColors(prodColors.filter(c => c !== color));
    } else {
      setProdColors([...prodColors, color]);
    }
  };

  // Return Login Overlay if not authenticated
  if (!token) {
    return (
      <div id="admin-login-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div 
          id="admin-login-card"
          className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl p-8 border border-slate-100 animate-in fade-in zoom-in-95 duration-200 relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            id="admin-login-close"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-black p-2 rounded-full hover:bg-slate-50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="text-center mb-6">
            <div className="bg-slate-950 text-white p-3 rounded-2xl inline-block mb-3 shadow-md">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Seller Admin Access
            </h2>
            <p className="text-slate-500 text-xs mt-1">
              Enter administrator password to list shoes and update configuration
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Admin Password
              </label>
              <input
                id="admin-pwd-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                required
              />
            </div>

            {loginError && (
              <div className="bg-rose-50 text-rose-700 text-xs font-medium p-3 rounded-xl flex items-center gap-2 border border-rose-100">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="bg-amber-50 text-amber-800 text-[11px] p-3 rounded-xl border border-amber-100 space-y-1">
              <span className="font-bold">🔑 Note:</span>
              <p className="leading-relaxed">
                Configure custom password using <span className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">ADMIN_PASSWORD</span> inside secrets settings, or use the default password: <span className="font-mono bg-white font-bold px-1 py-0.5 rounded border border-amber-200">admin123</span>
              </p>
            </div>

            <button
              id="admin-login-submit"
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-slate-950 hover:bg-black text-white font-semibold py-3.5 rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
            >
              {isLoggingIn ? 'Verifying Credentials...' : 'Sign in to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div 
        id="admin-dashboard-content"
        className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dashboard Header */}
        <div className="bg-slate-950 text-white p-5 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/15 p-2 rounded-xl text-red-500">
              <Settings className="h-5 w-5 animate-spin-slow" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight">
                Seller Control Panel
              </h2>
              <p className="text-[10px] sm:text-xs text-slate-400 font-mono">
                WASSUP FOOTWEARS CATALOG MANAGEMENT
              </p>
            </div>
          </div>
          
          <button
            id="admin-dashboard-close"
            onClick={onClose}
            className="bg-white/10 text-slate-300 hover:text-white p-2 rounded-full hover:bg-white/15 transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="border-b border-slate-100 bg-slate-50/60 flex flex-wrap gap-2 px-6 py-3">
          <button
            id="tab-btn-products"
            onClick={() => { setActiveTab('products'); setFeedback(null); }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'products'
                ? 'bg-black text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-black'
            }`}
          >
            Product Catalog ({products.length})
          </button>
          <button
            id="tab-btn-add-product"
            onClick={() => { resetProductForm(); setActiveTab('add-product'); }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'add-product'
                ? 'bg-black text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-black'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{editingProductId ? 'Edit Product' : 'Add New Shoe'}</span>
          </button>
          <button
            id="tab-btn-settings"
            onClick={() => { setActiveTab('settings'); setFeedback(null); }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-black text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-black'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span>WhatsApp & Store Settings</span>
          </button>
        </div>

        {/* Operation Feedback alerts */}
        {feedback && (
          <div className="mx-6 mt-4">
            <div className={`p-3 sm:p-4 rounded-xl flex items-center gap-2 border text-xs sm:text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                : 'bg-rose-50 text-rose-800 border-rose-100'
            }`}>
              {feedback.type === 'success' ? (
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          </div>
        )}

        {/* Dashboard Body / Tab views */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* TAB 1: PRODUCT LISTING CATALOG */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Current Footwear Inventory
                </span>
                <button
                  onClick={() => { resetProductForm(); setActiveTab('add-product'); }}
                  className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>List New Shoe</span>
                </button>
              </div>

              {products.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                  <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-600 font-medium">No shoes listed in the catalog yet.</p>
                  <p className="text-slate-400 text-xs mt-1">Click the list button above to add your first footwear!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((p) => (
                    <div 
                      key={p.id}
                      className="border border-slate-100 bg-slate-50/50 p-4 rounded-2xl flex gap-3 relative hover:border-slate-300 transition-colors"
                    >
                      {/* Left: Thumbnail image */}
                      <div className="w-20 h-20 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 flex items-center justify-center">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600'; }}
                        />
                      </div>

                      {/* Middle: Details text */}
                      <div className="flex-1 min-w-0 pr-12">
                        <span className="bg-slate-200 text-slate-800 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase">
                          {p.category}
                        </span>
                        <h4 className="font-display font-bold text-slate-900 text-sm truncate mt-1">
                          {p.name}
                        </h4>
                        <p className="text-slate-950 text-xs font-extrabold font-mono mt-0.5">
                          ₹{p.price.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                          {p.sizes.length} sizes • {p.colors?.join(', ') || 'No color variants'}
                        </p>
                      </div>

                      {/* Right: Actions */}
                      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
                        <button
                          id={`admin-edit-btn-${p.id}`}
                          onClick={() => handleEditProductClick(p)}
                          className="bg-white hover:bg-slate-100 text-slate-700 hover:text-black p-1.5 rounded-lg border border-slate-200 transition-colors shadow-sm"
                          title="Edit Shoe"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          id={`admin-delete-btn-${p.id}`}
                          onClick={() => handleDeleteProductClick(p.id, p.name)}
                          className="bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-1.5 rounded-lg border border-slate-200 hover:border-rose-100 transition-colors shadow-sm"
                          title="Delete Shoe"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCT FORM (ADD/EDIT) */}
          {activeTab === 'add-product' && (
            <form onSubmit={handleProductSubmit} className="space-y-6 max-w-3xl">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <h3 className="font-display font-extrabold text-slate-900 text-base">
                  {editingProductId ? `Edit Catalog Item: ${prodName}` : 'List New Shoe in Catalog'}
                </h3>
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-slate-400 hover:text-black text-xs font-semibold hover:underline"
                >
                  Clear Form
                </button>
              </div>

              {/* Grid fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Name */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Shoe Name *
                  </label>
                  <input
                    id="form-prod-name"
                    type="text"
                    required
                    placeholder="e.g. Wassup Retro-Glow Runner"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                  />
                </div>

                {/* Price (INR) */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Retail Price (₹ INR) *
                  </label>
                  <input
                    id="form-prod-price"
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 3499"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                  />
                </div>

                {/* Category Selector */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Category *
                  </label>
                  <select
                    id="form-prod-category"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>

                {/* Stock Status */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Stock Availability *
                  </label>
                  <select
                    id="form-prod-stock"
                    value={prodStockStatus}
                    onChange={(e) => setProdStockStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Description field */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  id="form-prod-desc"
                  rows={3}
                  placeholder="Tell customers about the materials, design aesthetic, and features of this shoe..."
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none resize-none"
                />
              </div>

              {/* Sizing selection box */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Sizing Selection (Choose all available sizes) *
                </label>
                <div className="flex flex-wrap gap-2 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {AVAILABLE_SIZES.map((size) => {
                    const isSelected = prodSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        id={`form-size-${size.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => toggleSizeSelection(size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-red-500 text-white border-red-500'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors selection box */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Color Variants (Choose available colors)
                </label>
                <div className="flex flex-wrap gap-2 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {COMMON_COLORS.map((color) => {
                    const isSelected = prodColors.includes(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        id={`form-color-${color.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => toggleColorSelection(color)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          isSelected
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Image upload section */}
              <div className="space-y-3">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Product Image *
                </label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Option A: Upload file */}
                  <div className="border-2 border-dashed border-slate-200 p-5 rounded-2xl bg-slate-50/50 flex flex-col items-center justify-center text-center">
                    <input
                      id="form-image-file"
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="form-image-file"
                      className="cursor-pointer flex flex-col items-center gap-2"
                    >
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-slate-600">
                        {isUploading ? (
                          <RefreshCw className="h-5 w-5 animate-spin" />
                        ) : (
                          <Upload className="h-5 w-5" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {isUploading ? 'Uploading to Server...' : 'Upload Image File'}
                      </span>
                      <span className="text-[10px] text-slate-400 leading-normal">
                        Select a shoe image from your device
                      </span>
                    </label>
                  </div>

                  {/* Option B: Insert public URL */}
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-slate-500 mb-1">
                      OR: Provide Public Image URL
                    </span>
                    <input
                      id="form-image-url"
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-3 py-2 rounded-lg text-xs transition-all outline-none"
                    />
                    <span className="text-[9px] text-slate-400 mt-1 leading-normal">
                      Useful for using Unsplash or external CDN footwear photos
                    </span>
                  </div>
                </div>

                {/* Upload Image Preview */}
                {prodImage && (
                  <div className="flex items-center gap-4 bg-slate-100 p-3 rounded-xl border border-slate-200/50 max-w-md">
                    <div className="w-14 h-14 bg-white rounded-lg overflow-hidden border border-slate-200/50 flex items-center justify-center shrink-0">
                      <img 
                        src={prodImage} 
                        alt="Preview" 
                        className="w-full h-full object-cover" 
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600'; }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] text-emerald-600 font-bold block">
                        Image Configured
                      </span>
                      <p className="text-[9px] text-slate-500 truncate mt-0.5">
                        {prodImage}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProdImage('')}
                      className="text-slate-400 hover:text-red-500 text-xs font-bold"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Form buttons */}
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  id="form-submit-btn"
                  type="submit"
                  className="bg-slate-950 hover:bg-black text-white font-bold px-6 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-md active:scale-98"
                >
                  <Save className="h-4 w-4" />
                  <span>{editingProductId ? 'Update Catalog Product' : 'List Product in Catalog'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold px-6 py-3 rounded-xl text-xs sm:text-sm active:scale-98"
                >
                  Cancel / Clear
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: SETTINGS EDITOR */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSettingsSubmit} className="space-y-6 max-w-2xl">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-display font-extrabold text-slate-900 text-base">
                  Configure Store & WhatsApp Redirections
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-normal">
                  Update your contact details and message strings so customer queries route to the correct WhatsApp workspace automatically.
                </p>
              </div>

              {/* Store Name */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Store Brand Name *
                </label>
                <input
                  id="settings-store-name"
                  type="text"
                  required
                  value={setStoreName}
                  onChange={(e) => setSetStoreName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                />
              </div>

              {/* WhatsApp Contact Mobile */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  WhatsApp Contact Number (With country code, no symbols) *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-mono">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    id="settings-wa-number"
                    type="text"
                    required
                    placeholder="+919999999999"
                    value={setWhatsappNumber}
                    onChange={(e) => setSetWhatsappNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 pl-11 pr-4 py-3 rounded-xl text-sm transition-all outline-none"
                  />
                </div>
                <span className="text-[10px] text-slate-400 leading-normal block">
                  Example: <span className="font-mono">+919999999999</span> (Keep country code prefix like +91 for India, no spaces or dashes).
                </span>
              </div>

              {/* Store Physical Address */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Store Headquarters Address
                </label>
                <input
                  id="settings-address"
                  type="text"
                  value={setAddress}
                  onChange={(e) => setSetAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none"
                />
              </div>

              {/* Social Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Instagram Handle/URL
                  </label>
                  <input
                    id="settings-instagram"
                    type="url"
                    placeholder="https://instagram.com/yourhandle"
                    value={setInstagramUrl}
                    onChange={(e) => setSetInstagramUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-xs sm:text-sm transition-all outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    Facebook Handle/URL
                  </label>
                  <input
                    id="settings-facebook"
                    type="url"
                    placeholder="https://facebook.com/yourhandle"
                    value={setFacebookUrl}
                    onChange={(e) => setSetFacebookUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-xs sm:text-sm transition-all outline-none"
                  />
                </div>
              </div>

              {/* Welcome Message Template */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  WhatsApp Inquiry Message Template
                </label>
                <textarea
                  id="settings-template"
                  rows={4}
                  required
                  value={setWelcomeMessage}
                  onChange={(e) => setSetWelcomeMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 text-slate-900 px-4 py-3 rounded-xl text-sm transition-all outline-none resize-none font-mono text-xs"
                />
                <div className="bg-slate-100 p-3 rounded-xl space-y-1 text-[10px] text-slate-600 border border-slate-200/50">
                  <span className="font-bold uppercase">📊 Dynamic Template Variables:</span>
                  <p>You can use these keys in your message. They will be replaced automatically upon inquiry trigger:</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li><span className="font-bold text-red-500">&#123;productName&#125;</span> - Replaced with actual shoe name</li>
                    <li><span className="font-bold text-red-500">&#123;selectedSize&#125;</span> - Replaced with customer selected size</li>
                    <li><span className="font-bold text-red-500">&#123;selectedColor&#125;</span> - Replaced with customer chosen color variant</li>
                    <li><span className="font-bold text-red-500">&#123;productImage&#125;</span> - Replaced with high-quality absolute image URL</li>
                  </ul>
                </div>
              </div>

              {/* Submit settings */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  id="settings-submit-btn"
                  type="submit"
                  className="bg-slate-950 hover:bg-black text-white font-bold px-6 py-3.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-md active:scale-98"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Configuration</span>
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
