/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string; // Base64 or local static URL /uploads/...
  sizes: string[]; // e.g. ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]
  description: string;
  colors: string[]; // e.g. ["Black", "White", "Red"]
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  category: 'Men' | 'Women' | 'Kids' | 'Unisex';
  createdAt: string;
}

export interface StoreSettings {
  whatsappNumber: string; // e.g. "+919999999999"
  welcomeMessage: string; // template for WhatsApp message
  storeName: string;
  address: string;
  instagramUrl?: string;
  facebookUrl?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  error: string | null;
}
