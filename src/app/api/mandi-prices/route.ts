import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { cropTranslations } from "@/data/listings";
import type { MandiPrice } from "@/data/mockData";
import { getMandiPrices } from "@/lib/mandi-prices";

export async function GET() {
  await connection();
  return Response.json(await getMandiPrices(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const secret = process.env.SYNC_SECRET, key = process.env.SUPABASE_SERVICE_ROLE_KEY, url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!secret || !key || !url) return Response.json({ synced: 0, source: "none", note: "Sync is not configured." }, { status: 503 });
  const auth = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`), actual = Buffer.from(auth);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return Response.json({ synced: 0, source: "none", note: "Unauthorized." }, { status: 401 });
  if (!process.env.DATA_GOV_API_KEY) return Response.json({ synced: 0, source: "none", note: "Data source is not configured." }, { status: 503 });
  let body: Record<string, unknown>;
  try { const raw = await request.text(); body = raw.trim() ? JSON.parse(raw) : {}; if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error(); } catch { return Response.json({ synced: 0, source: "none", note: "Invalid request." }, { status: 400 }); }
  const keys = ["state", "commodity", "district", "market"] as const;
  if (keys.some((key) => body[key] !== undefined && (typeof body[key] !== "string" || !(body[key] as string).trim() || (body[key] as string).length > 100))) return Response.json({ synced: 0, source: "none", note: "Invalid filters." }, { status: 400 });
  const params = new URLSearchParams({ "api-key": process.env.DATA_GOV_API_KEY, format: "json", limit: "10", offset: "0" });
  if (!keys.some((key) => body[key] !== undefined)) { body.state = "Andhra Pradesh"; body.commodity = "Groundnut"; }
  for (const key of keys) if (typeof body[key] === "string") params.set(`filters[${key === "state" ? "state.keyword" : key}]`, (body[key] as string).trim());
  try {
    const response = await fetch(`https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) return Response.json({ synced: 0, source: "data.gov.in", note: response.status === 429 ? "Data source rate limit reached; try later." : response.status === 403 ? "Data source denied access." : "Data source unavailable." }, { status: response.status === 429 ? 429 : 502 });
    const data = await response.json();
    if (!Array.isArray(data.records)) throw new Error("Invalid upstream response");
    const rows = new Map<string, { crop_en: string; crop_te: string; mandi: string; price_per_qtl: number; recorded_date: string; updated_at: string }>();
    for (const record of data.records.slice(0, 10)) {
      if (!record || typeof record !== "object") continue;
      const crop = Object.keys(cropTranslations).find((name) => name.toLowerCase() === String(record.commodity ?? "").trim().toLowerCase()) as MandiPrice["crop"] | undefined;
      const mandi = typeof record.market === "string" ? record.market.trim() : "";
      const price = Number(record.modal_price);
      const dateParts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(record.arrival_date ?? ""));
      if (!crop || !mandi || !Number.isSafeInteger(price) || price <= 0 || price > 2147483647 || !dateParts) continue;
      const date = `${dateParts[3]}-${dateParts[2]}-${dateParts[1]}`;
      const parsedDate = new Date(`${date}T00:00:00Z`);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) continue;
      const row = { crop_en: crop, crop_te: cropTranslations[crop], mandi, price_per_qtl: price, recorded_date: date, updated_at: new Date().toISOString() };
      const id = `${crop.toLowerCase()}|${mandi.toLowerCase()}|${date}`;
      const previous = rows.get(id);
      if (!previous || row.price_per_qtl > previous.price_per_qtl) rows.set(id, row);
    }
    if (!rows.size) return Response.json({ synced: 0, source: "data.gov.in", note: "No supported valid records returned." });
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await admin.from("mandi_prices").upsert([...rows.values()], { onConflict: "crop_en,mandi,recorded_date" });
    if (error) throw new Error("Database error");
    return Response.json({ synced: rows.size, source: "data.gov.in", note: "At most ten records were requested; coverage may be partial." });
  } catch { return Response.json({ synced: 0, source: "data.gov.in", note: "Sync failed. Please try again later." }, { status: 502 }); }
}
