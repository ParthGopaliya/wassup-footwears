/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, Sparkles, AlertCircle, Info, PhoneCall, 
  ChevronRight, ArrowRight, Star, Heart, CheckCircle 
} from 'lucide-react';
import { Product, StoreSettings } from './types';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import { 
  isSupabaseConfigured,
  getSupabaseProducts,
  getSupabaseSettings,
  updateSupabaseSettings,
  createSupabaseProduct,
  updateSupabaseProduct,
  deleteSupabaseProduct
} from './lib/supabase';

export default function App() {
  // Global Store States
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    whatsappNumber: '+919999999999',
    welcomeMessage: 'Hi Wassup Footwears! I would like to inquire about the *{productName}* in size *{selectedSize}* and color *{selectedColor}*. Here is the product image URL for reference: {productImage}',
    storeName: 'Wassup Footwears',
    address: '123 Sneaker Lane, Style Hub, India',
    instagramUrl: 'https://instagram.com',
    facebookUrl: 'https://facebook.com',
  });

  // UI States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Authentication State
  const [token, setToken] = useState<string | null>(localStorage.getItem('wassup_admin_token'));
  const [loginError, setLoginError] = useState<string | null>(null);

  // DOM Refs
  const catalogRef = useRef<HTMLDivElement>(null);

  // Initial Data Fetch
  useEffect(() => {
    const initFetch = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (isSupabaseConfigured) {
          // Fetch from Supabase
          const prodsData = await getSupabaseProducts();
          let settingsData = await getSupabaseSettings();
          
          if (!settingsData) {
            // Create default settings row in Supabase
            const defaultSet: StoreSettings = {
              whatsappNumber: '+919999999999',
              welcomeMessage: 'Hi Wassup Footwears! I would like to inquire about the *{productName}* in size *{selectedSize}* and color *{selectedColor}*. Here is the product image URL for reference: {productImage}',
              storeName: 'Wassup Footwears',
              address: '123 Sneaker Lane, Style Hub, India',
              instagramUrl: 'https://instagram.com',
              facebookUrl: 'https://facebook.com',
            };
            await updateSupabaseSettings(defaultSet);
            settingsData = defaultSet;
          }
          
          setProducts(prodsData);
          setSettings(settingsData);

          // Deep-link check for specific product in URL query parameter e.g. ?product=prod-1
          const urlParams = new URLSearchParams(window.location.search);
          const deepLinkId = urlParams.get('product');
          if (deepLinkId) {
            const matchedProduct = prodsData.find((p: Product) => p.id === deepLinkId);
            if (matchedProduct) {
              setSelectedProduct(matchedProduct);
            }
          }
        } else {
          // Fetch from local server
          const [prodRes, setRes] = await Promise.all([
            fetch('/api/products'),
            fetch('/api/settings')
          ]);

          if (prodRes.ok && setRes.ok) {
            const prodsData = await prodRes.json();
            const settingsData = await setRes.json();
            setProducts(prodsData);
            setSettings(settingsData);
            
            // Deep-link check for specific product in URL query parameter e.g. ?product=prod-1
            const urlParams = new URLSearchParams(window.location.search);
            const deepLinkId = urlParams.get('product');
            if (deepLinkId) {
              const matchedProduct = prodsData.find((p: Product) => p.id === deepLinkId);
              if (matchedProduct) {
                setSelectedProduct(matchedProduct);
              }
            }
          } else {
            setError('Failed to download product catalog. Reconnecting to Wassup database...');
          }
        }
      } catch (err: any) {
        setError(`Database connection offline: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    initFetch();
  }, []);

  // Validate JWT on load if present
  useEffect(() => {
    if (token) {
      if (isSupabaseConfigured) {
        if (token !== 'supabase-admin-session') {
          handleLogout();
        }
        return;
      }
      fetch('/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (!data.valid) {
          handleLogout();
        }
      })
      .catch(() => handleLogout());
    }
  }, [token]);

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('wassup_admin_token');
  };

  const handleLogin = async (password: string): Promise<boolean> => {
    setLoginError(null);
    try {
      if (isSupabaseConfigured) {
        const expected = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';
        if (password === expected) {
          setToken('supabase-admin-session');
          localStorage.setItem('wassup_admin_token', 'supabase-admin-session');
          return true;
        } else {
          setLoginError('Authentication rejected. Check password.');
          return false;
        }
      } else {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        
        const data = await response.json();
        if (response.ok && data.token) {
          setToken(data.token);
          localStorage.setItem('wassup_admin_token', data.token);
          return true;
        } else {
          setLoginError(data.error || 'Authentication rejected. Check password.');
          return false;
        }
      }
    } catch (err: any) {
      setLoginError(`Network failure during login: ${err.message}`);
      return false;
    }
  };

  // Admin mutation wrappers
  const handleUpdateSettings = async (newSettings: StoreSettings): Promise<boolean> => {
    try {
      if (isSupabaseConfigured) {
        const success = await updateSupabaseSettings(newSettings);
        if (success) {
          setSettings(newSettings);
          return true;
        }
      } else {
        const response = await fetch('/api/settings', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newSettings)
        });
        if (response.ok) {
          setSettings(newSettings);
          return true;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleCreateProduct = async (newProd: Omit<Product, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      if (isSupabaseConfigured) {
        const created = await createSupabaseProduct(newProd);
        if (created) {
          setProducts([created, ...products]);
          return true;
        }
      } else {
        const response = await fetch('/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newProd)
        });
        if (response.ok) {
          const created = await response.json();
          setProducts([created, ...products]);
          return true;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleUpdateProduct = async (id: string, updatedFields: Partial<Product>): Promise<boolean> => {
    try {
      if (isSupabaseConfigured) {
        const updated = await updateSupabaseProduct(id, updatedFields);
        if (updated) {
          setProducts(products.map(p => p.id === id ? updated : p));
          if (selectedProduct?.id === id) {
            setSelectedProduct(updated);
          }
          return true;
        }
      } else {
        const response = await fetch(`/api/products/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedFields)
        });
        if (response.ok) {
          const updated = await response.json();
          setProducts(products.map(p => p.id === id ? updated : p));
          if (selectedProduct?.id === id) {
            setSelectedProduct(updated);
          }
          return true;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleDeleteProduct = async (id: string): Promise<boolean> => {
    try {
      if (isSupabaseConfigured) {
        const success = await deleteSupabaseProduct(id);
        if (success) {
          setProducts(products.filter(p => p.id !== id));
          if (selectedProduct?.id === id) {
            setSelectedProduct(null);
          }
          return true;
        }
      } else {
        const response = await fetch(`/api/products/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          setProducts(products.filter(p => p.id !== id));
          if (selectedProduct?.id === id) {
            setSelectedProduct(null);
          }
          return true;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const scrollToProducts = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Filter logic (combines Search Query and Category select)
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.colors?.some(color => color.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  return (
    <div id="app-root-layout" className="min-h-screen bg-[#F4F4F2] flex flex-col font-sans selection:bg-[#1A1A1A] selection:text-white text-[#1A1A1A]">
      
      {/* Dynamic Navigation Bar */}
      <Navbar
        settings={settings}
        isAuthenticated={!!token}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onScrollToProducts={scrollToProducts}
      />

      <main className="flex-grow">
        {/* Modern Immersive Hero Section with dynamic inline query controls */}
        <HeroSection
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          totalProductsCount={filteredProducts.length}
        />

        {/* Global Error Banner */}
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
            <div className="bg-white text-red-600 p-4 rounded-none border border-red-500/25 flex items-center gap-3 text-xs font-bold uppercase tracking-wider">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Catalog Showcase Segment */}
        <div 
          ref={catalogRef}
          id="catalog-showcase" 
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
        >
          {/* Header of catalog */}
          <div className="flex flex-col sm:flex-row items-baseline justify-between gap-2 border-b border-[#1A1A1A]/10 pb-5 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tighter text-[#1A1A1A]">
                {selectedCategory === 'All' ? 'Trending Footwear Catalog' : `Wassup ${selectedCategory}`}
              </h2>
              <p className="text-[#1A1A1A]/60 text-xs sm:text-sm mt-1 font-medium">
                Selected from premium raw materials and designed for raw streetwear aesthetics
              </p>
            </div>
            
            {/* Direct query counter */}
            <span className="text-[10px] font-sans font-bold bg-white text-[#1A1A1A] px-3.5 py-2 rounded-none border border-[#1A1A1A]/10 tracking-widest uppercase">
              {filteredProducts.length} PAIRS DISPLAYED
            </span>
          </div>

          {/* Loading view */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-[#1A1A1A]/50">
              <div className="w-8 h-8 rounded-none border-2 border-[#1A1A1A]/20 border-t-[#1A1A1A] animate-spin"></div>
              <span className="text-xs font-bold uppercase tracking-widest">Syncing product inventory...</span>
            </div>
          ) : (
            <>
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-white border border-[#1A1A1A]/10 rounded-none p-8 max-w-xl mx-auto shadow-sm">
                  <Info className="h-10 w-10 text-[#1A1A1A]/30 mx-auto mb-3" />
                  <h3 className="font-display font-black text-[#1A1A1A] text-lg uppercase tracking-tight">No Matching Footwear Found</h3>
                  <p className="text-[#1A1A1A]/60 text-xs mt-1 leading-relaxed font-medium">
                    We couldn't find any sneakers matching "<span className="font-mono text-[#1A1A1A]">{searchQuery}</span>" in the <span className="font-semibold text-[#1A1A1A]">{selectedCategory}</span> category. Let's try searching something else or clearing the search!
                  </p>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                    className="mt-6 bg-[#1A1A1A] text-white font-bold text-xs px-5 py-3 rounded-none uppercase tracking-widest transition-all hover:opacity-90 active:scale-95 border border-transparent"
                  >
                    Clear Filters & Show All
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      settings={settings}
                      onViewDetails={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Feature Highlights Grid Section */}
        <div className="bg-[#E8E8E6] border-t border-b border-[#1A1A1A]/10 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
              <div className="p-6 rounded-none bg-white border border-[#1A1A1A]/5 space-y-3 shadow-sm">
                <div className="w-10 h-10 bg-[#1A1A1A] text-white rounded-none flex items-center justify-center mx-auto sm:mx-0 font-bold font-sans text-xs uppercase tracking-wider">
                  01
                </div>
                <h4 className="font-display font-black text-[#1A1A1A] text-sm uppercase tracking-widest">Pick Your Style & Size</h4>
                <p className="text-[#1A1A1A]/70 text-xs leading-relaxed font-medium">
                  Browse our vibrant catalog, click quick-view to read details, and choose your size and color.
                </p>
              </div>

              <div className="p-6 rounded-none bg-white border border-[#1A1A1A]/5 space-y-3 shadow-sm">
                <div className="w-10 h-10 bg-[#1A1A1A] text-white rounded-none flex items-center justify-center mx-auto sm:mx-0 font-bold font-sans text-xs uppercase tracking-wider">
                  02
                </div>
                <h4 className="font-display font-black text-[#1A1A1A] text-sm uppercase tracking-widest">Inquire on WhatsApp</h4>
                <p className="text-[#1A1A1A]/70 text-xs leading-relaxed font-medium">
                  Click the WhatsApp query button. It automatically constructs a message containing your size, color, and product URL for the seller.
                </p>
              </div>

              <div className="p-6 rounded-none bg-white border border-[#1A1A1A]/5 space-y-3 shadow-sm">
                <div className="w-10 h-10 bg-[#1A1A1A] text-white rounded-none flex items-center justify-center mx-auto sm:mx-0 font-bold font-sans text-xs uppercase tracking-wider">
                  03
                </div>
                <h4 className="font-display font-black text-[#1A1A1A] text-sm uppercase tracking-widest">Complete with the Seller</h4>
                <p className="text-[#1A1A1A]/70 text-xs leading-relaxed font-medium">
                  The seller will confirm live inventory, provide additional close-up photos if requested, and help finalize your checkout via chat!
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Beautiful styled footer with social and storefront address information */}
      <Footer 
        settings={settings} 
        onScrollToProducts={scrollToProducts} 
      />

      {/* MODAL 1: Product Specs details view */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          settings={settings}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* MODAL 2: Administrator controller overlay */}
      {isAdminOpen && (
        <AdminPanel
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          products={products}
          onCreateProduct={handleCreateProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onClose={() => setIsAdminOpen(false)}
          token={token}
          onLogin={handleLogin}
          loginError={loginError}
        />
      )}
    </div>
  );
}
