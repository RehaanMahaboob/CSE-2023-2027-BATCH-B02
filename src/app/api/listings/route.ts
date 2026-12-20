import { connection } from "next/server";
import { mockListings, cropTranslations } from "@/data/listings";
import { supabase } from "@/lib/supabase";
import type { MandiPrice } from "@/data/mockData";

export async function GET() {
  await connection();
  if (!supabase) return Response.json({ listings: mockListings, mode: "mock" }, { headers: { "Cache-Control": "no-store" } });
  const { data, error } = await supabase.from("crop_listings").select("*, buyer_offers(*)").order("created_at", { ascending: false });
  if (error) return Response.json({ error: "Unable to load listings" }, { status: 503 });
  return Response.json({ listings: data, mode: "live" }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
  if (!body || typeof body !== "object") return Response.json({ error: "Invalid request" }, { status: 400 });
  const { crop, quantity, price, location } = body as Record<string, unknown>;
  if (typeof crop !== "string" || !Object.hasOwn(cropTranslations, crop) || typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0 || typeof price !== "number" || !Number.isSafeInteger(price) || price <= 0 || price > 2147483647 || typeof location !== "string" || !location.trim() || location.length > 200) return Response.json({ error: "Invalid listing" }, { status: 400 });
  if (!supabase) return Response.json({ error: "Supabase not configured", mode: "mock" }, { status: 503 });
  const { data, error } = await supabase.from("crop_listings").insert({ crop_en: crop, crop_te: cropTranslations[crop as MandiPrice["crop"]], quantity_qtl: quantity, expected_price: price, location: location.trim() }).select("*, buyer_offers(*)").single();
  if (error) return Response.json({ error: "Unable to publish listing" }, { status: 503 });
  return Response.json({ listing: data }, { status: 201 });
}
