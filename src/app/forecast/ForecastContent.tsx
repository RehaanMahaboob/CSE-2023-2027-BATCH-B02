"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { mandiPrices, type MandiPrice } from "@/data/mockData";
import { useLanguage } from "@/components/AppShell";

const crops: MandiPrice["crop"][] = ["Groundnut", "Tomato", "Cotton", "Chilli", "Onion"];
const mandis: MandiPrice["mandi"][] = ["Anantapur", "Kurnool", "Guntur", "Hyderabad"];
const cropTe: Record<MandiPrice["crop"], string> = { Groundnut: "వేరుశెనగ", Tomato: "టమాటా", Cotton: "పత్తి", Chilli: "మిర్చి", Onion: "ఉల్లిపాయ" };
const mandiTe: Record<MandiPrice["mandi"], string> = { Anantapur: "అనంతపురం", Kurnool: "కర్నూలు", Guntur: "గుంటూరు", Hyderabad: "హైదరాబాద్" };
const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export default function ForecastContent() {
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const requested = searchParams.get("crop");
  const initialCrop = crops.find((crop) => crop.toLowerCase() === requested?.toLowerCase()) ?? "Groundnut";
  const [crop, setCrop] = useState<MandiPrice["crop"]>(initialCrop);
  const [mandi, setMandi] = useState<MandiPrice["mandi"]>(() => mandiPrices.find((item) => item.crop === initialCrop)?.mandi ?? "Anantapur");
  const [days, setDays] = useState<7 | 30>(7);
  const record = mandiPrices.find((item) => item.crop === crop && item.mandi === mandi);
  const comparable = mandiPrices.filter((item) => item.crop === crop && item.mandi !== mandi).sort((a, b) => b.pricePerQuintal - a.pricePerQuintal);
  const chartData = useMemo(() => {
    if (!record) return [];
    const history = record.trend7Days.map((price, index) => ({ day: `-${6 - index}`, history: price, forecast: undefined as number | undefined }));
    const dailyChange = (record.trend7Days[6] - record.trend7Days[0]) / 6;
    const future = Array.from({ length: days }, (_, index) => ({ day: `+${index + 1}`, history: undefined as number | undefined, forecast: Math.max(0, record.pricePerQuintal + dailyChange * (index + 1)) }));
    future[0].forecast = record.pricePerQuintal;
    history[history.length - 1].forecast = record.pricePerQuintal;
    return [...history, ...future];
  }, [record, days]);
  const projected = record ? Math.max(0, record.pricePerQuintal + ((record.trend7Days[6] - record.trend7Days[0]) / 6) * 7) : 0;
  const change = record ? (projected / record.pricePerQuintal - 1) * 100 : 0;
  const signal = change >= 2 ? "Hold for 7 Days" : change <= -2 ? "Sell Now" : "Watch Market";
  const signalTe = change >= 2 ? "7 రోజులు వేచి ఉండండి" : change <= -2 ? "ఇప్పుడే అమ్మండి" : "మార్కెట్ గమనించండి";
  return <div className="mx-auto max-w-3xl space-y-6 pb-2">
    <h1 className="text-2xl font-bold text-[#1F2937]">{isEnglish ? "Price Forecast" : "ధరల అంచనా"}</h1>
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="space-y-2 font-semibold text-[#1F2937]">{isEnglish ? "Crop" : "పంట"}<select value={crop} onChange={(event) => { const next = event.target.value as MandiPrice["crop"]; setCrop(next); setMandi(mandiPrices.find((item) => item.crop === next)?.mandi ?? "Anantapur"); }} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base">{crops.map((value) => <option key={value} value={value}>{isEnglish ? value : cropTe[value]}</option>)}</select></label>
      <label className="space-y-2 font-semibold text-[#1F2937]">{isEnglish ? "Mandi" : "మార్కెట్"}<select value={mandi} onChange={(event) => setMandi(event.target.value as MandiPrice["mandi"])} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base">{mandis.map((value) => <option key={value} value={value}>{isEnglish ? value : mandiTe[value]}</option>)}</select></label>
    </section>
    {record ? <>
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-center gap-3"><span className={`rounded-md px-3 py-2 font-bold ${change >= 2 ? "bg-[#F0FDF4] text-[#15803D]" : change <= -2 ? "bg-[#FFFBEB] text-[#D97706]" : "bg-[#F3F4F6] text-[#1F2937]"}`}>{isEnglish ? signal : signalTe}</span><p className="text-[#1F2937]">{isEnglish ? `Sample estimate: prices are expected to ${change >= 0 ? "rise" : "fall"} about ${Math.abs(change).toFixed(1)}% over 7 days.` : `నమూనా అంచనా: 7 రోజుల్లో ధరలు సుమారు ${Math.abs(change).toFixed(1)}% ${change >= 0 ? "పెరగవచ్చు" : "తగ్గవచ్చు"}.`}</p></div></section>
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[[isEnglish ? "Current Price" : "ప్రస్తుత ధర", record.pricePerQuintal], [isEnglish ? "Predicted 7-Day Price" : "7 రోజుల అంచనా ధర", projected], [isEnglish ? "Expected Range" : "అంచనా పరిధి", projected * .95, projected * 1.05]].map(([label, value, upper]) => <div key={String(label)} className="rounded-xl border border-[#E5E7EB] bg-white p-4"><p className="text-sm text-[#6B7280]">{label}</p><p className="mt-2 font-bold tabular-nums text-[#1F2937]">{typeof upper === "number" ? `${money(Number(value) * .95)}–${money(upper)}` : money(Number(value))}<span className="text-sm font-medium text-[#6B7280]"> / qtl</span></p></div>)}</section>
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-4"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-bold text-[#1F2937]">{isEnglish ? "Price Trend & Forecast" : "ధరల ధోరణి & అంచనా"}</h2><div className="flex gap-1">{([7, 30] as const).map((value) => <button key={value} onClick={() => setDays(value)} className={`min-h-12 rounded-lg border px-3 font-semibold ${days === value ? "border-[#1B5E20] bg-[#1B5E20] text-white" : "border-[#E5E7EB] text-[#1F2937]"}`}>{value} {isEnglish ? "Days" : "రోజులు"}</button>)}</div></div><div className="h-64"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}><CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" /><XAxis dataKey="day" tick={{ fill: "#6B7280", fontSize: 12 }} /><YAxis width={68} tickFormatter={(value: number) => `₹${value.toLocaleString("en-IN")}`} tick={{ fill: "#6B7280", fontSize: 12 }} /><Tooltip formatter={(value) => [money(Number(value)), isEnglish ? "Price / qtl" : "ధర / క్వింటాల్"]} contentStyle={{ borderColor: "#E5E7EB", color: "#1F2937" }} /><Line dataKey="history" name={isEnglish ? "Past prices" : "గత ధరలు"} stroke="#1B5E20" strokeWidth={3} dot={false} connectNulls /><Line dataKey="forecast" name={isEnglish ? "Forecast" : "అంచనా"} stroke="#D97706" strokeWidth={3} strokeDasharray="6 5" dot={false} connectNulls /></ComposedChart></ResponsiveContainer></div></section>
      <section><h2 className="mb-3 font-bold text-[#1F2937]">{isEnglish ? "Nearby Mandi Prices" : "సమీప మార్కెట్ ధరలు"}</h2><div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">{comparable.length ? comparable.map((item) => <div key={item.mandi} className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3 last:border-b-0"><span className="text-[#1F2937]">{isEnglish ? item.mandi : mandiTe[item.mandi]}</span><span className="font-bold tabular-nums text-[#1F2937]">{money(item.pricePerQuintal)} / qtl</span></div>) : <p className="p-4 text-[#6B7280]">{isEnglish ? "No other sample mandi prices are available." : "ఇతర మార్కెట్ నమూనా ధరలు అందుబాటులో లేవు."}</p>}</div></section>
    </> : <p className="rounded-xl border border-[#E5E7EB] bg-white p-5 text-[#6B7280]">{isEnglish ? "No sample price is available for this crop and mandi." : "ఈ పంట మరియు మార్కెట్‌కు నమూనా ధర లేదు."}</p>}
  </div>;
}
