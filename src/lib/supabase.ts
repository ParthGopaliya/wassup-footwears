import { createClient } from '@supabase/supabase-js';
import { Product, StoreSettings } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('placeholder'));

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Table name constants
const PRODUCTS_TABLE = 'products';
const SETTINGS_TABLE = 'settings';
const STORAGE_BUCKET = 'products'; // Common bucket name created in Step 3

export async function getSupabaseProducts(): Promise<Product[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .select('*')
    .order('createdAt', { ascending: false });

  if (error) {
    console.error('Error fetching products from Supabase:', error);
    throw error;
  }
  return data || [];
}

export async function getSupabaseSettings(): Promise<StoreSettings | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from(SETTINGS_TABLE)
    .select('*')
    .maybeSingle();

  if (error) {
    console.error('Error fetching settings from Supabase:', error);
    throw error;
  }
  return data;
}

export async function updateSupabaseSettings(settings: StoreSettings): Promise<boolean> {
  if (!supabase) return false;
  
  // Settings table is a single-row config. We'll upsert using a fixed id.
  const { error } = await supabase
    .from(SETTINGS_TABLE)
    .upsert({
      id: 'store-settings',
      ...settings
    });

  if (error) {
    console.error('Error updating settings in Supabase:', error);
    return false;
  }
  return true;
}

export async function createSupabaseProduct(newProd: Omit<Product, 'id' | 'createdAt'>): Promise<Product | null> {
  if (!supabase) return null;
  
  const payload = {
    ...newProd,
    createdAt: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('Error creating product in Supabase:', error);
    return null;
  }
  return data;
}

export async function updateSupabaseProduct(id: string, updatedFields: Partial<Product>): Promise<Product | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .update(updatedFields)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating product in Supabase:', error);
    return null;
  }
  return data;
}

export async function deleteSupabaseProduct(id: string): Promise<boolean> {
  if (!supabase) return false;

  const { error } = await supabase
    .from(PRODUCTS_TABLE)
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting product from Supabase:', error);
    return false;
  }
  return true;
}

/**
 * Uploads a file to Supabase Storage bucket and returns the public URL.
 */
export async function uploadToSupabaseStorage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');

  // Create a unique filename to avoid collision
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}-${Date.now()}.${fileExt}`;
  const filePath = `product-images/${fileName}`;

  // Upload to the bucket 'products'
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file);

  if (uploadError) {
    console.error('Error uploading to storage bucket:', uploadError);
    throw uploadError;
  }

  // Get public URL
  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);

  if (!data || !data.publicUrl) {
    throw new Error('Could not retrieve public URL for uploaded file.');
  }

  return data.publicUrl;
}
