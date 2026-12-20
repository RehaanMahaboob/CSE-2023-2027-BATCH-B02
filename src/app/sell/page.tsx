"use client";

import { useState, type FormEvent } from "react";
import { buyerOffers, cropListings, mandiPrices, type CropListing, type MandiPrice } from "@/data/mockData";
import { useLanguage } from "@/components/AppShell";

const crops: MandiPrice["crop"][] = ["Groundnut", "Tomato", "Cotton", "Chilli", "Onion"];
const cropTe: Record<MandiPrice["crop"], string> = { Groundnut: "వేరుశెనగ", Tomato: "టమాటా", Cotton: "పత్తి", Chilli: "మిర్చి", Onion: "ఉల్లిపాయ" };
const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

export default function SellPage() {
  const { language } = useLanguage();
  const en = language === "en";
  const [tab, setTab] = useState<"listings" | "post">("listings");
  const [listings, setListings] = useState<CropListing[]>(cropListings);
  const [accepted, setAccepted] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [crop, setCrop] = useState<MandiPrice["crop"]>("Groundnut");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("Anantapur, AP");
  const reference = mandiPrices.find((item) => item.crop === crop && item.mandi === "Anantapur") ?? mandiPrices.find((item) => item.crop === crop);

  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(quantity);
    const asking = Number(price);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(asking) || asking <= 0 || !location.trim()) return;
    setListings((current) => [{ id: `new-${Date.now()}`, crop, variety: en ? "Fresh harvest" : "తాజా పంట", quantityQuintals: amount, pricePerQuintal: asking, location: location.trim(), seller: en ? "You" : "మీరు" }, ...current]);
    setQuantity(""); setPrice(""); setToast(en ? "Your crop listing has been published." : "మీ పంట జాబితా ప్రచురించబడింది."); setTab("listings");
    window.setTimeout(() => setToast(""), 3500);
  }

  return <div className="mx-auto max-w-3xl space-y-5 pb-2">
    <h1 className="text-2xl font-bold text-[#1F2937]">{en ? "Sell Your Crop" : "మీ పంట అమ్మండి"}</h1>
    <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E5E7EB] bg-white p-1" role="tablist" aria-label={en ? "Sell page views" : "అమ్మకం పేజీ వీక్షణలు"}>
      <button role="tab" aria-selected={tab === "listings"} onClick={() => setTab("listings")} className={`min-h-12 rounded-lg px-3 font-semibold ${tab === "listings" ? "bg-[#1B5E20] text-white" : "text-[#1F2937]"}`}>{en ? "My Listings" : "నా జాబితాలు"}</button>
      <button role="tab" aria-selected={tab === "post"} onClick={() => setTab("post")} className={`min-h-12 rounded-lg px-3 font-semibold ${tab === "post" ? "bg-[#1B5E20] text-white" : "text-[#1F2937]"}`}>{en ? "Post New Crop" : "కొత్త పంట జాబితా"}</button>
    </div>
    {toast && <p role="status" className="rounded-lg border border-[#15803D] bg-white p-3 font-semibold text-[#15803D]">{toast}</p>}
    {tab === "post" ? <form onSubmit={publish} className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6">
      <h2 className="text-lg font-bold text-[#1F2937]">{en ? "Post New Crop" : "కొత్త పంట జాబితా"}</h2>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Crop" : "పంట"}<select value={crop} onChange={(event) => setCrop(event.target.value as MandiPrice["crop"])} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 font-normal">{crops.map((value) => <option key={value} value={value}>{en ? value : cropTe[value]}</option>)}</select></label>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Quantity (quintals)" : "పరిమాణం (క్వింటాళ్లు)"}<input required min="0.1" step="0.1" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] px-3 font-normal tabular-nums" /></label>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Expected Price (₹/qtl)" : "ఆశించిన ధర (₹/క్వింటాల్)"}<input required min="1" step="1" type="number" value={price} onChange={(event) => setPrice(event.target.value)} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] px-3 font-normal tabular-nums" />{reference && <span className="block text-sm font-normal text-[#6B7280]">{en ? `Today's ${reference.mandi} mandi reference: ${formatPrice(reference.pricePerQuintal)} / qtl` : `నేటి ${reference.mandi} మార్కెట్ ధర: ${formatPrice(reference.pricePerQuintal)} / క్వింటాల్`}</span>}</label>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Mandi / Village Location" : "మార్కెట్ / గ్రామం"}<input required value={location} onChange={(event) => setLocation(event.target.value)} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] px-3 font-normal" /></label>
      <button type="submit" className="min-h-12 w-full rounded-lg bg-[#1B5E20] px-4 font-bold text-white hover:bg-[#144517]">{en ? "Publish Listing" : "జాబితాను ప్రచురించండి"}</button>
    </form> : <section className="space-y-3" aria-label={en ? "Active listings and buyer offers" : "జాబితాలు మరియు కొనుగోలుదారుల ఆఫర్లు"}>
      {listings.map((item) => { const offer = buyerOffers.find((value) => value.listingId === item.id); const isAccepted = accepted.includes(item.id); return <article key={item.id} className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-[#1F2937]">{en ? item.crop : (cropTe[item.crop as MandiPrice["crop"]] ?? item.crop)}</h2><p className="mt-1 text-sm text-[#6B7280]">{item.location}</p></div><span className={`rounded-md px-3 py-2 text-sm font-bold ${isAccepted ? "bg-[#F0FDF4] text-[#15803D]" : offer ? "bg-[#FFFBEB] text-[#D97706]" : "bg-[#F0FDF4] text-[#15803D]"}`}>{isAccepted ? (en ? "Accepted" : "ఆమోదించబడింది") : offer ? (en ? "Offer Received" : "ఆఫర్ వచ్చింది") : (en ? "Active" : "క్రియాశీలం")}</span></div><div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[#1F2937]"><p><span className="text-[#6B7280]">{en ? "Quantity" : "పరిమాణం"}: </span><strong className="tabular-nums">{item.quantityQuintals} qtl</strong></p><p><span className="text-[#6B7280]">{en ? "Asking price" : "అడిగిన ధర"}: </span><strong className="tabular-nums">{formatPrice(item.pricePerQuintal)} / qtl</strong></p></div>{offer && <div className="mt-4 border-t border-[#E5E7EB] pt-4"><h3 className="font-bold text-[#1F2937]">{en ? "Buyer Offer" : "కొనుగోలుదారు ఆఫర్"}</h3><p className="mt-2 font-semibold text-[#1F2937]">{offer.buyerName} <span className="tabular-nums">· {formatPrice(offer.offeredPricePerQuintal)} / qtl</span></p><p className="mt-1 text-sm text-[#6B7280]">{offer.pickupNote} · {en ? "Sample offer" : "నమూనా ఆఫర్"}</p><div className="mt-3 flex flex-wrap gap-2"><button disabled={isAccepted} onClick={() => setAccepted((current) => [...current, item.id])} className="min-h-12 rounded-lg bg-[#1B5E20] px-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{isAccepted ? (en ? "Offer Accepted" : "ఆఫర్ అంగీకరించబడింది") : (en ? "Accept Offer" : "ఆఫర్ అంగీకరించండి")}</button><a href={`tel:${offer.phone}`} className="flex min-h-12 items-center rounded-lg border border-[#E5E7EB] px-4 font-semibold text-[#1F2937]">{en ? "Call Buyer" : "కొనుగోలుదారుకు కాల్"}</a></div></div>}</article>; })}
    </section>}
  </div>;
}
