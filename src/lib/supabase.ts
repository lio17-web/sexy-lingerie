import { createClient } from '@supabase/supabase-js';

// ⚠️ Sécurité : vérification des variables d'environnement
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase env variables are missing");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ===================== TYPES =====================

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  sizes: string[];
  badge: string | null;
  in_stock: boolean;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string;
  size: string;
  quantity: number;
  unit_price: number;
  created_at: string;
};

export type Order = {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  city: string;
  status: 'En attente' | 'Livré' | 'Annulé';
  total: number;
  notes: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
};

export type CartItem = {
  product: Product;
  size: string;
  quantity: number;
};