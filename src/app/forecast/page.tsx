import { Suspense } from "react";
import ForecastContent from "./ForecastContent";

export default function ForecastPage() {
  return <Suspense fallback={<div className="mx-auto max-w-3xl rounded-xl border border-[#E5E7EB] bg-white p-6 text-[#6B7280]">Loading forecast…</div>}><ForecastContent /></Suspense>;
}
