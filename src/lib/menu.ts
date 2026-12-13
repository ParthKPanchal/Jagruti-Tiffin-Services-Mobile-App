// Menu data: the MenuItem type and a function to load today's menu from Supabase.

import { supabase } from '@/lib/supabase';

/** One row of the `menu_items` table (see supabase/schema.sql). */
export type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: number; // in rupees, e.g. 150 = ₹150
  image_url: string | null;
  is_available: boolean;
};

/**
 * Loads today's menu: every item marked `is_available`, cheapest first.
 * Throws an error if Supabase can't be reached.
 */
export async function fetchTodaysMenu(): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from('menu_items')
    .select('id, name, description, price, image_url, is_available')
    .eq('is_available', true)
    .order('price', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Formats a price for display: 150 -> "₹150", 99.5 -> "₹99.50". */
export function formatPrice(price: number): string {
  const value = Number(price);
  return Number.isInteger(value) ? `₹${value}` : `₹${value.toFixed(2)}`;
}
