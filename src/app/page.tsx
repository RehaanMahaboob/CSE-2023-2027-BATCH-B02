"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Droplets, Search, Sun, Wind } from "lucide-react";
import { mandiPrices, type MandiPrice } from "@/data/mockData";
import { fallbackWeather, type Weather } from "@/data/weather";
import { useLanguage } from "@/components/AppShell";
import type { Price } from "@/lib/mandi-prices";

const mandis = ["All", "Anantapur", "Kurnool", "Guntur", "Hyderabad"] as const;
const cropTe: Record<MandiPrice["crop"], string> = { Groundnut: "వేరుశెనగ", Tomato: "టమాటా", Cotton: "పత్తి", Chilli: "మిర్చి", Onion: "ఉల్లిపాయ" };
const mandiTe: Record<MandiPrice["mandi"], string> = { Anantapur: "అనంతపురం", Kurnool: "కర్నూలు", Guntur: "గుంటూరు", Hyderabad: "హైదరాబాద్" };

function Sparkline({ values, rising }: { values: number[]; rising: boolean }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${27 - ((value - min) / (max - min || 1)) * 22}`).join(" ");
  return <svg aria-label="Seven day price trend" role="img" viewBox="0 0 100 30" className="h-8 w-24 overflow-visible"><polyline points={points} fill="none" stroke={rising ? "#15803D" : "#B91C1C"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function PriceCard({ item, language }: { item: Price; language: "en" | "te" }) {
  const positive = (item.changePercent ?? 0) >= 0;
  const Arrow = positive ? ArrowUpRight : ArrowDownRight;
  return <Link href={`/forecast?crop=${encodeURIComponent(item.crop)}`} className="block min-h-48 rounded-xl border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-[#1B5E20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]">
    <div className="flex items-start justify-between gap-3">
      <div><h3 className="text-lg font-bold text-[#1F2937]">{language === "en" ? item.crop : item.cropTe}</h3><p className="mt-1 text-sm text-[#6B7280]">{language === "en" ? item.mandi : (mandiTe[item.mandi as MandiPrice["mandi"]] ?? item.mandi)} {language === "en" ? "Mandi" : "మార్కెట్"}</p>{item.recordedDate && <p className="text-sm text-[#6B7280]">{item.recordedDate}</p>}</div>
      {item.changePercent !== null && <span className={`inline-flex min-h-8 items-center gap-0.5 rounded-md px-2 text-sm font-bold tabular-nums ${positive ? "bg-[#F0FDF4] text-[#15803D]" : "bg-[#FEF2F2] text-[#B91C1C]"}`}><Arrow aria-hidden="true" size={16} />{Math.abs(item.changePercent).toFixed(1)}%</span>}
    </div>
    <div className="mt-4 flex items-end justify-between gap-2"><p className="text-xl font-bold tabular-nums text-[#1F2937]">₹{item.pricePerQuintal.toLocaleString("en-IN")} <span className="text-sm font-medium text-[#6B7280]">/ qtl</span></p>{item.trend7Days.length === 7 && <Sparkline values={item.trend7Days} rising={positive} />}</div>
  </Link>;
}

export default function Home() {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);
  const [priceSource, setPriceSource] = useState<"supabase" | "mock" | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/mandi-prices", { signal: controller.signal }).then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((data) => { if (!Array.isArray(data.prices) || !["mock", "supabase"].includes(data.source)) throw new Error(); setPrices(data.prices); setPriceSource(data.source); }).catch(() => { if (!controller.signal.aborted) { setPrices(mandiPrices.map((item) => ({ ...item, cropTe: cropTe[item.crop], recordedDate: null }))); setPriceSource("mock"); } });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/weather", { signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error("Weather unavailable");
      return response.json();
    }).then((data: Weather) => {
      if (![data.tempC, data.humidity, data.windKmh].every((value) => typeof value === "number" && Number.isFinite(value)) || typeof data.conditionEn !== "string" || typeof data.conditionTe !== "string" || !(typeof data.updatedAt === "string" || data.updatedAt === null)) throw new Error("Invalid weather response");
      setWeather(data);
    }).catch(() => { if (!controller.signal.aborted) setWeather(fallbackWeather); });
    return () => controller.abort();
  }, []);
  const [selectedMandi, setSelectedMandi] = useState<(typeof mandis)[number]>("All");
  const labels = language === "en";
  const WeatherIcon = weather?.conditionEn === "Rain" || weather?.conditionEn === "Drizzle" ? CloudRain : weather?.conditionEn === "Thunderstorm" ? CloudLightning : weather?.conditionEn === "Snow" ? CloudSnow : weather?.conditionEn === "Fog" ? CloudFog : weather?.conditionEn === "Cloudy" || weather?.conditionEn === "Unknown" ? Cloud : weather?.conditionEn === "Partly Cloudy" ? CloudSun : Sun;
  const filtered = useMemo(() => prices.filter((item) => (selectedMandi === "All" || item.mandi.toLowerCase().includes(selectedMandi.toLowerCase())) && `${item.crop} ${item.cropTe} ${item.mandi} ${mandiTe[item.mandi as MandiPrice["mandi"]] ?? ""}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [prices, query, selectedMandi]);
  return <div className="space-y-6 pb-2">
    <section aria-label={labels ? "Local weather" : "స్థానిక వాతావరణం"} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 sm:gap-x-7">
      <div className="flex min-w-40 items-center gap-2"><WeatherIcon aria-hidden="true" className="text-[#D97706]" size={24} /><div><p className="font-semibold text-[#1F2937]">{labels ? "Anantapur, AP" : "అనంతపురం, AP"}</p><p className="text-sm text-[#6B7280]">{weather ? (labels ? weather.conditionEn : weather.conditionTe) : (labels ? "Loading…" : "లోడ్ అవుతోంది…")}{weather?.updatedAt === null && <span> · {labels ? "Sample" : "నమూనా"}</span>}</p></div></div>
      <p className="min-w-16 text-2xl font-bold tabular-nums text-[#1F2937]">{weather ? weather.tempC : "—"}°C</p>
      <p className="flex min-w-28 items-center gap-1.5 text-sm text-[#1F2937]"><Droplets aria-hidden="true" size={17} className="text-[#6B7280]" />{weather ? weather.humidity : "—"}% {labels ? "humidity" : "తేమ"}</p>
      <p className="flex min-w-28 items-center gap-1.5 text-sm text-[#1F2937]"><Wind aria-hidden="true" size={17} className="text-[#6B7280]" />{weather ? weather.windKmh : "—"} km/h {labels ? "wind" : "గాలి"}</p>
    </section>
    <section aria-label={labels ? "Search and filter mandi prices" : "ధరలను వెతికి వడపోసుకోండి"} className="space-y-3">
      <label className="flex min-h-12 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 focus-within:border-[#1B5E20]"><Search aria-hidden="true" size={19} className="shrink-0 text-[#6B7280]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels ? "Search crop or mandi" : "పంట లేదా మార్కెట్ వెతకండి"} className="min-h-12 w-full bg-transparent text-[#1F2937] outline-none placeholder:text-[#6B7280]" /></label>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label={labels ? "Filter by mandi" : "మార్కెట్ ద్వారా వడపోత"}>
        {mandis.map((mandi) => <button key={mandi} type="button" aria-pressed={selectedMandi === mandi} onClick={() => setSelectedMandi(mandi)} className={`min-h-12 shrink-0 rounded-full border px-4 font-semibold ${selectedMandi === mandi ? "border-[#1B5E20] bg-[#1B5E20] text-white" : "border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#1B5E20]"}`}>{mandi === "All" ? (labels ? "All" : "అన్నీ") : labels ? mandi : mandiTe[mandi]}</button>)}
      </div>
    </section>
    <section aria-labelledby="prices-heading">
      <h1 id="prices-heading" className="mb-4 text-xl font-bold text-[#1F2937]">{labels ? "Latest Mandi Prices" : "తాజా మార్కెట్ ధరలు"}</h1>
      <p className="mb-3 text-sm text-[#6B7280]">{priceSource === "supabase" ? (labels ? "Latest stored AGMARKNET prices; dates shown per market." : "తాజాగా నిల్వ చేసిన AGMARKNET ధరలు; మార్కెట్ వారీగా తేదీలు చూపబడ్డాయి.") : priceSource === "mock" ? (labels ? "Sample prices" : "నమూనా ధరలు") : (labels ? "Loading prices…" : "ధరలు లోడ్ అవుతున్నాయి…")}</p>
      {priceSource && (filtered.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{filtered.map((item) => <PriceCard key={`${item.crop}-${item.mandi}`} item={item} language={language} />)}</div> : <p className="rounded-xl border border-[#E5E7EB] bg-white p-5 text-[#6B7280]">{labels ? "No prices match your search." : "మీ వెతుకులాటకు ధరలు లేవు."}</p>)}
    </section>
    <section aria-label={labels ? "Quick actions" : "త్వరిత చర్యలు"} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Link href="/forecast" className="flex min-h-14 items-center justify-center rounded-lg bg-[#1B5E20] px-4 text-center font-bold text-white hover:bg-[#144517] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]">{labels ? "Check Price Forecast" : "ధరల అంచనా చూడండి"}</Link>
      <Link href="/sell" className="flex min-h-14 items-center justify-center rounded-lg border border-[#1B5E20] bg-white px-4 text-center font-bold text-[#1B5E20] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]">{labels ? "Sell My Crop" : "నా పంట అమ్మండి"}</Link>
    </section>
  </div>;
}
