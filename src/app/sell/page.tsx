"use client";

import { useEffect, useState, type FormEvent } from "react";
import { mandiPrices, type MandiPrice } from "@/data/mockData";
import { cropTranslations, type Listing } from "@/data/listings";
import { useLanguage } from "@/components/AppShell";

const crops: MandiPrice["crop"][] = ["Groundnut", "Tomato", "Cotton", "Chilli", "Onion"];
const cropTe = cropTranslations;
const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

export default function SellPage() {
  const { language } = useLanguage();
  const en = language === "en";
  const [tab, setTab] = useState<"listings" | "post">("listings");
  const [listings, setListings] = useState<Listing[]>([]);
  const [mode, setMode] = useState<"mock" | "live" | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/listings", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error("Unable to load");
      const data = await response.json();
      setListings(data.listings); setMode(data.mode);
    }).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const [toast, setToast] = useState("");
  const [crop, setCrop] = useState<MandiPrice["crop"]>("Groundnut");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("Anantapur, AP");
  const reference = mandiPrices.find((item) => item.crop === crop && item.mandi === "Anantapur") ?? mandiPrices.find((item) => item.crop === crop);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(quantity), asking = Number(price);
    if (busy || !Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(asking) || asking <= 0 || !location.trim()) return;
    setBusy(true); setError(false);
    try {
      if (mode === "mock") {
        setListings((current) => [{ id: `new-${Date.now()}`, crop_en: crop, crop_te: cropTe[crop], quantity_qtl: amount, expected_price: asking, location: location.trim(), status: "Active", created_at: null, buyer_offers: [] }, ...current]);
      } else {
        const response = await fetch("/api/listings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ crop, quantity: amount, price: asking, location }) });
        if (!response.ok) throw new Error("Unable to publish");
        const data = await response.json();
        setListings((current) => [data.listing, ...current]);
      }
      setQuantity(""); setPrice(""); setLocation("Anantapur, AP"); setCrop("Groundnut"); setToast(en ? "Your crop listing has been published." : "మీ పంట జాబితా ప్రచురించబడింది."); setTab("listings");
      window.setTimeout(() => setToast(""), 3500);
    } catch { setError(true); } finally { setBusy(false); }
  }
  async function accept(listingId: string, offerId: string) {
    if (busy) return;
    setBusy(true); setError(false);
    try {
      if (mode !== "mock") {
        const response = await fetch(`/api/offers/${encodeURIComponent(offerId)}/accept`, { method: "PATCH" });
        if (!response.ok) throw new Error("Unable to accept");
      }
      setListings((current) => current.map((item) => item.id === listingId ? { ...item, status: "Accepted", buyer_offers: item.buyer_offers.map((offer) => offer.id === offerId ? { ...offer, status: "Accepted" } : offer) } : item));
    } catch { setError(true); } finally { setBusy(false); }
  }

  return <div className="mx-auto max-w-3xl space-y-5 pb-2">
    <h1 className="text-2xl font-bold text-[#1F2937]">{en ? "Sell Your Crop" : "మీ పంట అమ్మండి"}</h1>
    <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E5E7EB] bg-white p-1" role="tablist" aria-label={en ? "Sell page views" : "అమ్మకం పేజీ వీక్షణలు"}>
      <button role="tab" aria-selected={tab === "listings"} onClick={() => setTab("listings")} className={`min-h-12 rounded-lg px-3 font-semibold ${tab === "listings" ? "bg-[#1B5E20] text-white" : "text-[#1F2937]"}`}>{en ? "My Listings" : "నా జాబితాలు"}</button>
      <button role="tab" aria-selected={tab === "post"} onClick={() => setTab("post")} className={`min-h-12 rounded-lg px-3 font-semibold ${tab === "post" ? "bg-[#1B5E20] text-white" : "text-[#1F2937]"}`}>{en ? "Post New Crop" : "కొత్త పంట జాబితా"}</button>
    </div>
    {mode === "mock" && <p className="rounded-lg border border-[#E5E7EB] bg-white p-3 text-[#1F2937]">{en ? "Sample data: changes are temporary and will be lost when you leave this page." : "నమూనా డేటా: మార్పులు తాత్కాలికం; ఈ పేజీని వదిలితే పోతాయి."}</p>}
    {error && <p role="alert" className="rounded-lg border border-[#B91C1C] bg-white p-3 text-[#B91C1C]">{en ? "Unable to complete the request. Please try again." : "అభ్యర్థన పూర్తి కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి."}</p>}
    {toast && <p role="status" className="rounded-lg border border-[#15803D] bg-white p-3 font-semibold text-[#15803D]">{toast}</p>}
    {tab === "post" ? <form onSubmit={publish} className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6">
      <h2 className="text-lg font-bold text-[#1F2937]">{en ? "Post New Crop" : "కొత్త పంట జాబితా"}</h2>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Crop" : "పంట"}<select value={crop} onChange={(event) => setCrop(event.target.value as MandiPrice["crop"])} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 font-normal">{crops.map((value) => <option key={value} value={value}>{en ? value : cropTe[value]}</option>)}</select></label>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Quantity (quintals)" : "పరిమాణం (క్వింటాళ్లు)"}<input required min="0.1" step="0.1" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] px-3 font-normal tabular-nums" /></label>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Expected Price (₹/qtl)" : "ఆశించిన ధర (₹/క్వింటాల్)"}<input required min="1" step="1" type="number" value={price} onChange={(event) => setPrice(event.target.value)} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] px-3 font-normal tabular-nums" />{reference && <span className="block text-sm font-normal text-[#6B7280]">{en ? `Today's ${reference.mandi} mandi reference: ${formatPrice(reference.pricePerQuintal)} / qtl` : `నేటి ${reference.mandi} మార్కెట్ ధర: ${formatPrice(reference.pricePerQuintal)} / క్వింటాల్`}</span>}</label>
      <label className="block space-y-2 font-semibold text-[#1F2937]">{en ? "Mandi / Village Location" : "మార్కెట్ / గ్రామం"}<input required value={location} onChange={(event) => setLocation(event.target.value)} className="min-h-12 w-full rounded-lg border border-[#E5E7EB] px-3 font-normal" /></label>
      <button type="submit" disabled={busy || loading || !mode} className="min-h-12 disabled:opacity-60 w-full rounded-lg bg-[#1B5E20] px-4 font-bold text-white hover:bg-[#144517]">{en ? "Publish Listing" : "జాబితాను ప్రచురించండి"}</button>
    </form> : <section className="space-y-3" aria-label={en ? "Active listings and buyer offers" : "జాబితాలు మరియు కొనుగోలుదారుల ఆఫర్లు"}>
      {loading && <p role="status">{en ? "Loading listings…" : "జాబితాలు లోడ్ అవుతున్నాయి…"}</p>}{!loading && !error && listings.length === 0 && <p>{en ? "No listings yet." : "ఇంకా జాబితాలు లేవు."}</p>}{listings.map((item) => { const offer = item.buyer_offers?.find((value) => value.status === "Accepted") ?? item.buyer_offers?.[0]; const isAccepted = item.status === "Accepted"; return <article key={item.id} className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-[#1F2937]">{en ? item.crop_en : item.crop_te}</h2><p className="mt-1 text-sm text-[#6B7280]">{item.location}</p></div><span className={`rounded-md px-3 py-2 text-sm font-bold ${isAccepted ? "bg-[#F0FDF4] text-[#15803D]" : offer ? "bg-[#FFFBEB] text-[#D97706]" : "bg-[#F0FDF4] text-[#15803D]"}`}>{isAccepted ? (en ? "Accepted" : "ఆమోదించబడింది") : offer ? (en ? "Offer Received" : "ఆఫర్ వచ్చింది") : (en ? "Active" : "క్రియాశీలం")}</span></div><div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[#1F2937]"><p><span className="text-[#6B7280]">{en ? "Quantity" : "పరిమాణం"}: </span><strong className="tabular-nums">{item.quantity_qtl} qtl</strong></p><p><span className="text-[#6B7280]">{en ? "Asking price" : "అడిగిన ధర"}: </span><strong className="tabular-nums">{formatPrice(item.expected_price)} / qtl</strong></p></div>{offer && <div className="mt-4 border-t border-[#E5E7EB] pt-4"><h3 className="font-bold text-[#1F2937]">{en ? "Buyer Offer" : "కొనుగోలుదారు ఆఫర్"}</h3><p className="mt-2 font-semibold text-[#1F2937]">{offer.buyer_name} <span className="tabular-nums">· {formatPrice(offer.offered_price)} / qtl</span></p><p className="mt-1 text-sm text-[#6B7280]">{offer.pickup_note}{mode === "mock" && (en ? " · Sample offer" : " · నమూనా ఆఫర్")}</p><div className="mt-3 flex flex-wrap gap-2"><button disabled={isAccepted || busy} onClick={() => accept(item.id, offer.id)} className="min-h-12 rounded-lg bg-[#1B5E20] px-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{isAccepted ? (en ? "Offer Accepted" : "ఆఫర్ అంగీకరించబడింది") : (en ? "Accept Offer" : "ఆఫర్ అంగీకరించండి")}</button><a href={`tel:${offer.buyer_phone}`} className="flex min-h-12 items-center rounded-lg border border-[#E5E7EB] px-4 font-semibold text-[#1F2937]">{en ? "Call Buyer" : "కొనుగోలుదారుకు కాల్"}</a></div></div>}</article>; })}
    </section>}
  </div>;
}
