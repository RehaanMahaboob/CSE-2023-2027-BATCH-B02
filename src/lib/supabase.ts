import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Listing, Offer } from "@/data/listings";

type ListingRow = Omit<Listing, "buyer_offers">;
type Database = {
  public: {
    Tables: {
      mandi_prices: { Row: { id: string; crop_en: string; crop_te: string; mandi: string; price_per_qtl: number; change_pct: number | null; trend_7d: unknown; recorded_date: string; updated_at: string }; Insert: { id?: string; crop_en: string; crop_te: string; mandi: string; price_per_qtl: number; change_pct?: number | null; trend_7d?: unknown; recorded_date?: string; updated_at?: string }; Update: { crop_en?: string; crop_te?: string; mandi?: string; price_per_qtl?: number; change_pct?: number | null; trend_7d?: unknown; recorded_date?: string; updated_at?: string }; Relationships: [] };
      crop_listings: { Row: ListingRow; Insert: Pick<ListingRow, "crop_en" | "crop_te" | "quantity_qtl" | "expected_price" | "location"> & Partial<Pick<ListingRow, "id" | "status" | "created_at">>; Update: Partial<ListingRow>; Relationships: [] };
      buyer_offers: { Row: Offer; Insert: Omit<Offer, "id" | "status" | "created_at"> & Partial<Pick<Offer, "id" | "status" | "created_at">>; Update: Partial<Offer>; Relationships: [{ foreignKeyName: "buyer_offers_listing_id_fkey"; columns: ["listing_id"]; isOneToOne: false; referencedRelation: "crop_listings"; referencedColumns: ["id"] }] };
    };
    Views: Record<string, never>;
    Functions: { accept_offer: { Args: { p_offer_id: string }; Returns: { offer_id: string; listing_id: string; status: string }[] } };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function createSupabaseClient(): SupabaseClient<Database> | null {
  if (!url || !anonKey) return null;
  try {
    return createClient<Database>(url, anonKey);
  } catch {
    return null;
  }
}

export const supabase = createSupabaseClient();
