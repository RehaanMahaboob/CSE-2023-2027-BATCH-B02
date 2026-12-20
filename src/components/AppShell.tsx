"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { BrainCircuit, CloudSun, House, Leaf, Store } from "lucide-react";

type Language = "en" | "te";
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void };
const LanguageContext = createContext<LanguageContextValue | null>(null);
export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside AppShell");
  return value;
}

const tabs = [
  { href: "/", icon: House, label: "Home", telugu: "హోమ్" },
  { href: "/forecast", icon: CloudSun, label: "Forecast", telugu: "వాతావరణం" },
  { href: "/sell", icon: Store, label: "Sell", telugu: "అమ్మండి" },
  { href: "/chat", icon: BrainCircuit, label: "Ask AI", telugu: "AIని అడగండి" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const value = useMemo(() => ({ language, setLanguage }), [language]);
  const pathname = usePathname();
  const navigation = (mobile = false) => (
    <nav aria-label="Main navigation" className={mobile ? "grid grid-cols-4" : "flex items-center gap-2"}>
      {tabs.map(({ href, icon: Icon, label, telugu }) => {
        const active = pathname === href;
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 font-semibold transition-colors ${mobile ? "flex-col gap-0.5 px-1 text-xs" : "text-sm"} ${active ? "bg-[#1B5E20] text-white" : "text-[#1F2937] hover:bg-[#EAF2E8]"}`}><Icon aria-hidden="true" size={mobile ? 20 : 18} strokeWidth={2} /><span>{language === "en" ? label : telugu}</span></Link>;
      })}
    </nav>
  );
  return <LanguageContext.Provider value={value}>
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Link href="/" aria-label="AgriConnect home" className="flex items-center gap-2 text-lg font-bold text-[#1B5E20]"><Leaf aria-hidden="true" size={23} strokeWidth={2.5} /><span>AgriConnect</span></Link>
        <div className="hidden md:block">{navigation()}</div>
        <button type="button" onClick={() => setLanguage(language === "en" ? "te" : "en")} aria-label={language === "en" ? "Switch language to Telugu" : "Switch language to English"} className="min-h-12 rounded-full border border-[#E5E7EB] bg-white px-3 font-semibold text-[#1F2937] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]">{language === "en" ? "EN | తెలుగు" : "తెలుగు | EN"}</button>
      </div>
    </header>
    <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-5xl px-4 pb-24 pt-5 md:pb-8">{children}</main>
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E7EB] bg-white px-2 pb-[env(safe-area-inset-bottom)] md:hidden">{navigation(true)}</div>
  </LanguageContext.Provider>;
}
