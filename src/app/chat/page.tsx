"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mic, Send, Sprout } from "lucide-react";
import { useLanguage } from "@/components/AppShell";

type Message = { id: number; role: "user" | "assistant"; text: string; source?: string; language: "en" | "te" };
const prompts = {
  en: ["Today's Groundnut price in Anantapur?", "Should I sell Tomato now or wait?", "Best time to water groundnut crop?", "Weather forecast for next 3 days?"],
  te: ["అనంతపురంలో నేటి వేరుశెనగ ధర ఎంత?", "టమాటాను ఇప్పుడు అమ్మాలా లేదా వేచి ఉండాలా?", "వేరుశెనగ పంటకు నీరు పెట్టడానికి మంచి సమయం?", "తదుపరి 3 రోజుల వాతావరణం ఎలా ఉంటుంది?"],
};

export default function ChatPage() {
  const { language } = useLanguage();
  const en = language === "en";
  const [messages, setMessages] = useState<Message[]>([{ id: 0, role: "assistant", text: en ? "Namaskaram! Ask me about mandi prices, crops, or local weather." : "నమస్కారం! మార్కెట్ ధరలు, పంటలు లేదా స్థానిక వాతావరణం గురించి అడగండి.", source: en ? "Source: AgriConnect Help" : "మూలం: అగ్రికనెక్ట్ సహాయం", language }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing]);
  async function send(text = input) {
    const question = text.trim();
    if (!question || typing) return;
    const lang = language;
    const history = messages.slice(1).filter((message) => message.source !== "error").slice(-20).map((message) => ({ role: message.role, content: message.text }));
    setMessages((old) => [...old, { id: idRef.current++, role: "user", text: question, language: lang }]);
    setInput("");
    setTyping(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: question, language: lang, history }) });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== "string" || !data.reply.trim() || typeof data.source !== "string") throw new Error("Chat unavailable");
      setMessages((old) => [...old, { id: idRef.current++, role: "assistant", text: data.reply, source: data.source, language: lang }]);
    } catch {
      setMessages((old) => [...old, { id: idRef.current++, role: "assistant", text: lang === "en" ? "Sorry, I can’t respond right now. Please try again." : "క్షమించండి, ప్రస్తుతం సమాధానం ఇవ్వలేకపోతున్నాను. దయచేసి మళ్లీ ప్రయత్నించండి.", source: "error", language: lang }]);
    } finally { setTyping(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); send(); }
  function mic() { setListening(true); setInput(en ? "Today's Groundnut price in Anantapur?" : "అనంతపురంలో నేటి వేరుశెనగ ధర ఎంత?"); window.setTimeout(() => setListening(false), 1300); }
  return <div className="mx-auto flex h-[calc(100dvh-10.5rem)] max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white md:h-[calc(100vh-9rem)]">
    <header className="flex min-h-16 items-center justify-between gap-3 border-b border-[#E5E7EB] px-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0FDF4] text-[#1B5E20]"><Sprout size={21} aria-hidden="true" /></span><div><h1 className="font-bold text-[#1F2937]">{en ? "AgriConnect Sahayak" : "అగ్రికనెక్ట్ సహాయక్"}</h1><p className="flex items-center gap-1.5 text-xs text-[#6B7280]"><span className="h-2 w-2 rounded-full bg-[#15803D]" />{en ? "Ready to help" : "సహాయానికి సిద్ధం"}</p></div></div><span className="rounded-full border border-[#E5E7EB] px-3 py-2 text-sm font-semibold text-[#1F2937]">{en ? "English" : "తెలుగు"}</span></header>
    <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FAF9F6] p-4" aria-live="polite">
      {messages.length <= 1 && <div className="mb-3"><p className="mb-2 text-sm font-semibold text-[#6B7280]">{en ? "Quick questions" : "త్వరిత ప్రశ్నలు"}</p><div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">{prompts[language].map((prompt) => <button key={prompt} onClick={() => send(prompt)} className="min-h-12 shrink-0 rounded-full border border-[#E5E7EB] bg-white px-4 text-left font-medium text-[#1F2937] hover:border-[#1B5E20]">{prompt}</button>)}</div></div>}
      {messages.map((message) => <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${message.role === "user" ? "rounded-br-sm bg-[#1B5E20] text-white" : "rounded-bl-sm border border-[#E5E7EB] bg-white text-[#1F2937]"}`}><p className="whitespace-pre-wrap leading-6">{message.text}</p>{message.source && message.source !== "error" && <p className={`mt-2 border-t pt-2 text-xs ${message.role === "user" ? "border-white/25 text-white/80" : "border-[#E5E7EB] text-[#6B7280]"}`}>{message.source}</p>}</div></div>)}
      {typing && <div className="flex justify-start"><p className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#6B7280]">{en ? "Sahayak is typing…" : "సహాయక్ టైప్ చేస్తున్నారు…"}</p></div>}
    </div>
    <form onSubmit={submit} className="border-t border-[#E5E7EB] bg-white p-3 pb-[calc(env(safe-area-inset-bottom)+5.25rem)] md:pb-3"><div className="mx-auto flex max-w-3xl items-center gap-2"><input value={input} onChange={(event) => setInput(event.target.value)} aria-label={en ? "Your question" : "మీ ప్రశ్న"} placeholder={en ? "Ask about prices, crops, or weather…" : "ధరలు, పంటలు లేదా వాతావరణం గురించి అడగండి…"} className="min-h-12 min-w-0 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-[#1F2937] outline-none focus:border-[#1B5E20]" /><button type="button" onClick={mic} aria-label={en ? "Use microphone" : "మైక్రోఫోన్ ఉపయోగించండి"} className={`relative flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-[#E5E7EB] ${listening ? "bg-[#F0FDF4] text-[#15803D]" : "text-[#1F2937]"}`}><Mic size={20} aria-hidden="true" />{listening && <span className="absolute -top-7 right-0 whitespace-nowrap rounded bg-white px-2 py-1 text-xs font-semibold text-[#15803D]">{en ? "Listening…" : "వింటున్నాను…"}</span>}</button><button type="submit" disabled={!input.trim() || typing} aria-label={en ? "Send message" : "సందేశం పంపండి"} className="flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-[#1B5E20] text-white disabled:opacity-50"><Send size={19} aria-hidden="true" /></button></div></form>
  </div>;
}

