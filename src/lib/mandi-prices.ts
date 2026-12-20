import "server-only";
import { mandiPrices } from "@/data/mockData";
import { cropTranslations } from "@/data/listings";
import { supabase } from "@/lib/supabase";
import type { MandiPrice } from "@/data/mockData";

export type Price = { crop: string; cropTe: string; mandi: string; pricePerQuintal: number; recordedDate: string | null; changePercent: number | null; trend7Days: number[] };
export const fallbackPrices: Price[] = mandiPrices.map((item) => ({ ...item, cropTe: cropTranslations[item.crop as MandiPrice["crop"]], recordedDate: null }));
export async function getMandiPrices(): Promise<{ prices: Price[]; source: "supabase" | "mock" }> {
  try {
    if (!supabase) throw new Error("Not configured");
    const { data, error } = await supabase.from("mandi_prices").select("crop_en,crop_te,mandi,price_per_qtl,recorded_date,trend_7d").order("recorded_date", { ascending: false }).order("updated_at", { ascending: false }).limit(1000);
    if (error || !data?.length) throw new Error("No prices");
    const seen = new Set<string>();
    const prices: Price[] = [];
    for (const row of data) {
      const key = `${row.crop_en.toLowerCase()}|${row.mandi.toLowerCase()}`;
      if (seen.has(key) || !row.crop_en || !row.crop_te || !row.mandi || !Number.isFinite(Number(row.price_per_qtl)) || Number(row.price_per_qtl) <= 0) continue;
      seen.add(key);
      const trend = Array.isArray(row.trend_7d) && row.trend_7d.length === 7 && row.trend_7d.every((n: unknown) => typeof n === "number" && Number.isFinite(n) && n > 0) && row.trend_7d[6] === Number(row.price_per_qtl) ? row.trend_7d as number[] : [];
      prices.push({ crop: row.crop_en, cropTe: row.crop_te, mandi: row.mandi, pricePerQuintal: Number(row.price_per_qtl), recordedDate: row.recorded_date, trend7Days: trend, changePercent: trend.length ? (trend[6] / trend[5] - 1) * 100 : null });
    }
    return prices.length ? { prices, source: "supabase" } : { prices: fallbackPrices, source: "mock" };
  } catch { return { prices: fallbackPrices, source: "mock" }; }
}
