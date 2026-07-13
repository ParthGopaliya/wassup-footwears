/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingBag, Lock, LogOut, Settings, PhoneCall } from 'lucide-react';
import { StoreSettings } from '../types';

interface NavbarProps {
  settings: StoreSettings;
  isAuthenticated: boolean;
  onLogout: () => void;
  onOpenAdmin: () => void;
  onScrollToProducts: () => void;
}

export default function Navbar({
  settings,
  isAuthenticated,
  onLogout,
  onOpenAdmin,
  onScrollToProducts,
}: NavbarProps) {
  return (
    <header id="app-header" className="sticky top-0 z-40 w-full bg-[#F4F4F2]/95 backdrop-blur-md border-b border-[#1A1A1A]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          id="brand-logo-container" 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div className="flex flex-col">
            <span className="font-display text-3xl sm:text-4xl font-black italic tracking-tighter text-[#1A1A1A] leading-none transition-transform duration-300 group-hover:scale-102">
              WASSUP
            </span>
            <span className="text-[9px] font-sans font-bold tracking-[0.25em] text-[#1A1A1A]/60 uppercase leading-none mt-1">
              Footwear Collective
            </span>
          </div>
        </div>

        {/* Navigation & Call to Actions */}
        <div id="nav-actions-container" className="flex items-center gap-2 sm:gap-6">
          <button
            id="nav-catalog-btn"
            onClick={onScrollToProducts}
            className="hidden md:inline-flex text-xs font-bold uppercase tracking-widest text-[#1A1A1A] hover:line-through decoration-2 transition-all px-3 py-2"
          >
            Catalogue
          </button>

          {/* WhatsApp Direct Line Quick badge */}
          <a
            id="navbar-wa-link"
            href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9+]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-[11px] font-bold uppercase tracking-wider px-3 sm:px-4 py-2 rounded-none transition-all shadow-sm"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">WhatsApp Inquire</span>
            <span className="sm:hidden">Inquire</span>
          </a>

          {/* Admin Control Actions */}
          {isAuthenticated ? (
            <div className="flex items-center gap-1 sm:gap-2 border-l border-[#1A1A1A]/10 pl-2 sm:pl-4">
              <button
                id="navbar-admin-dashboard-btn"
                onClick={onOpenAdmin}
                className="bg-[#1A1A1A] text-[#F4F4F2] text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-none flex items-center gap-1.5 transition-all shadow-sm hover:opacity-90"
                title="Go to Admin Panel"
              >
                <Settings className="h-3.5 w-3.5 animate-spin-slow" />
                <span>Admin</span>
              </button>
              <button
                id="navbar-logout-btn"
                onClick={onLogout}
                className="text-[#1A1A1A]/60 hover:text-red-600 p-2 hover:bg-[#1A1A1A]/5 transition-colors"
                title="Logout from Admin"
              >
                <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          ) : (
            <button
              id="navbar-login-trigger-btn"
              onClick={onOpenAdmin}
              className="text-[#1A1A1A]/60 hover:text-[#1A1A1A] p-2 hover:bg-[#1A1A1A]/5 transition-colors border border-transparent"
              title="Admin Login"
            >
              <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
