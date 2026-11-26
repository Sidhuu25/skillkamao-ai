"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, Pause, Square, Lock, Download } from "lucide-react";
import confetti from "canvas-confetti";

const TRACKS = {
  t1: { title: "Track 1: AI Website Designing & Digital Marketing", sub: "Claude, Groq AI, Hostinger, WordPress, Shopify, Meta Ads", lessons: [
    ["Claude se client website banao", "Step 1: Client ka naam aur niche likho. Step 2: Claude ko prompt do: single page website, hero, services, WhatsApp button. Step 3: Code save karo aur browser mein preview dekho. Neeche sandbox mein khud try karo."],
    ["Hostinger par domain aur hosting", "Step 1: Hostinger par plan lo. Step 2: Domain connect karo. Step 3: File manager mein site upload karo. Client ko live link bhejo."],
    ["WordPress aur Shopify basics", "Step 1: WordPress install karo, theme chuno. Step 2: Shopify store mein 5 products dalo. Step 3: Payment aur WhatsApp button lagao."],
    ["Meta Ads setup", "Step 1: Business Manager banao. Step 2: Local audience 3 se 5 km radius mein chuno. Step 3: Chhote daily budget se test chalao."],
    ["Client pitch aur delivery", "Step 1: Local dukaan ka Google listing check karo. Step 2: Demo website bana kar dikhao. Step 3: Advance lekar kaam shuru karo."]] },
  t2: { title: "Track 2: AI Graphic Designing & Viral Reels", sub: "AI Poster/Logo, Canva AI, CapCut, Reels Scripting", lessons: [
    ["Poster aur Reel script generate karo", "Step 1: Shop ka naam aur offer likho. Step 2: AI se hook, body, CTA wali script lo. Step 3: Neeche poster banao aur download karo."],
    ["Canva AI se logo aur poster", "Step 1: Canva mein Magic Design kholo. Step 2: Brand colours set karo. Step 3: PNG export karo."],
    ["CapCut mein reel edit", "Step 1: Clips import karo. Step 2: Auto captions lagao. Step 3: Beat par cuts karo aur export karo."],
    ["Viral hook formulas", "Step 1: Pehle 3 second mein sawal ya shock rakho. Step 2: Ek hi idea per reel. Step 3: Ant mein ek clear CTA do."],
    ["Client ko deliver karna", "Step 1: 3 posters aur 1 reel ka package banao. Step 2: Client ko price batao. Step 3: Payment ke baad files bhejo."]] },
} as const;
type TK = keyof typeof TRACKS;

async function pay(plan: "course" | "partner", done: () => void) {
  const o = await (await fetch("/api/create-order", { method: "POST", body: JSON.stringify({ plan }) })).json();
  if (!o.orderId) return alert("Order fail hua, dobara try karein.");
  await new Promise<void>((res) => { if ((window as any).Razorpay) return res(); const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => res(); document.body.appendChild(s); });
  new (window as any).Razorpay({ key: o.keyId, order_id: o.orderId, amount: o.amount, currency: "INR", name: "SkillKamao AI",
    handler: async (r: any) => {
      const v = await (await fetch("/api/verify-payment", { method: "POST", body: JSON.stringify(r) })).json();
      if (v.ok && v.plan === plan) { done(); confetti({ particleCount: 150, spread: 80 }); } else alert("Payment verify nahi hua.");
    } }).open();
}

export default function Home() {
  const [track, setTrack] = useState<TK | null>(null);
  const [lesson, setLesson] = useState(0);
  const [paid, setPaid] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<any>(null);
  const [code, setCode] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => { setPaid(localStorage.getItem("sk_course") === "1"); }, []);
  useEffect(() => { setOut(null); setInput(""); speechSynthesis?.cancel(); }, [lesson, track]);
  useEffect(() => {
    if (track !== "t2" || !out?.headline || !cv.current) return;
    const c = cv.current, x = c.getContext("2d")!; c.width = 800; c.height = 1000;
    const g = x.createLinearGradient(0, 0, 800, 1000); g.addColorStop(0, "#4f46e5"); g.addColorStop(1, "#10b981");
    x.fillStyle = g; x.fillRect(0, 0, 800, 1000); x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "bold 64px sans-serif"; x.fillText(String(out.headline).slice(0, 24), 400, 300);
    x.font = "bold 110px sans-serif"; x.fillText(String(out.offer).slice(0, 14), 400, 520);
    x.font = "40px sans-serif"; x.fillText(String(out.tagline).slice(0, 40), 400, 680); x.fillText(input, 400, 900);
  }, [out, track, input]);

  const speak = (t: string) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t);
    const vs = speechSynthesis.getVoices(); const v = vs.find((v) => v.lang === "hi-IN") || vs.find((v) => v.lang === "en-IN"); if (v) { u.voice = v; u.lang = v.lang; } speechSynthesis.speak(u); };
  const gen = async () => { setBusy(true); setOut(null);
    const r = await fetch("/api/generate", { method: "POST", body: JSON.stringify({ type: track === "t1" ? "website" : "reel", input }) });
    setOut(await r.json()); setBusy(false); };
  const unlock = () => pay("course", () => { localStorage.setItem("sk_course", "1"); setPaid(true); });

  const btn = "w-full rounded-xl px-5 py-4 font-semibold text-lg bg-emerald-500 text-black active:scale-95";
  if (!track) return (
    <main className="max-w-xl mx-auto p-5 space-y-8">
      <section className="pt-8 space-y-4">
        <h1 className="text-3xl font-extrabold leading-tight">Degree Hai Par Job Nahi? AI Se High-Demand Skills Seekho Aur Ghar Baithe Har Client Par <span className="text-emerald-400">₹1,500+</span> Kamao!</h1>
        <button className={btn} onClick={() => { setTrack("t1"); setLesson(0); }}>Start Free Practical Lesson 1 →</button>
      </section>
      {(Object.keys(TRACKS) as TK[]).map((k) => (
        <button key={k} onClick={() => { setTrack(k); setLesson(0); }} className="block w-full text-left rounded-2xl border border-indigo-500/40 p-5 bg-indigo-500/10">
          <div className="font-bold">{TRACKS[k].title}</div><div className="text-sm text-zinc-400 mt-1">{TRACKS[k].sub}</div></button>))}
      <section className="space-y-2"><h2 className="text-xl font-bold">Kaise Kamayenge?</h2>
        <p>1. 30 min mein practical seekho (₹49)</p><p>2. Agency Partner Pass unlock karo (₹59)</p><p>3. Local business clients laao, har project par 30% commission kamao</p></section>
    </main>);

  const T = TRACKS[track], [title, text] = T.lessons[lesson], locked = lesson > 0 && !paid;
  return (
    <main className="max-w-xl mx-auto p-5 space-y-5">
      <button className="text-sm text-zinc-400" onClick={() => setTrack(null)}>← Back</button>
      <h2 className="font-bold text-lg">{T.title}</h2>
      <div className="flex gap-2 overflow-x-auto">{T.lessons.map((_, i) => (
        <button key={i} onClick={() => setLesson(i)} className={`px-4 py-2 rounded-lg shrink-0 ${i === lesson ? "bg-indigo-500" : "bg-zinc-800"}`}>{i > 0 && !paid && <Lock size={14} className="inline mr-1" />}L{i + 1}</button>))}</div>
      <h3 className="text-xl font-bold">{title}</h3>
      {locked ? <button className={btn} onClick={unlock}>Unlock Full Practical Course + Live AI Tools – ₹49</button> : (<>
        <p className="text-zinc-300 leading-relaxed">{text}</p>
        <div className="flex gap-2"><button className={btn + " flex-1"} onClick={() => speak(text)}><Volume2 className="inline" /> Bol Kar Samjhao</button>
          <button className="px-4 rounded-xl bg-zinc-800" onClick={() => speechSynthesis.pause()}><Pause /></button>
          <button className="px-4 rounded-xl bg-zinc-800" onClick={() => speechSynthesis.cancel()}><Square /></button></div>
        {lesson === 0 && (<div className="rounded-2xl border border-zinc-700 p-4 space-y-3">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={track === "t1" ? "Sharma Gym, Delhi" : "50% Off on Salon"} className="w-full p-4 rounded-xl bg-zinc-900 border border-zinc-700" />
          <button disabled={busy || !input.trim()} className={btn + " disabled:opacity-50"} onClick={gen}>{busy ? "Ban raha hai..." : track === "t1" ? "Generate Live Website & Ad" : "Generate Poster & Reel Script"}</button>
          {out?.error && <p className="text-red-400">{out.error}</p>}
          {track === "t1" && out?.html && (<><button className="text-sm underline" onClick={() => setCode(!code)}>{code ? "Preview" : "View Code"}</button>
            {code ? <pre className="text-xs overflow-auto max-h-80 bg-zinc-900 p-3">{out.html}</pre> : <iframe sandbox="" srcDoc={out.html} className="w-full h-96 bg-white rounded-xl" />}
            <p className="whitespace-pre-wrap">{out.ad}</p></>)}
          {track === "t2" && out?.hook && (<><p className="whitespace-pre-wrap"><b>Hook:</b> {out.hook}{"\n"}<b>Body:</b> {out.body}{"\n"}<b>CTA:</b> {out.cta}</p>
            <canvas ref={cv} className="w-full rounded-xl" />
            <button className={btn} onClick={() => { const a = document.createElement("a"); a.download = "poster.png"; a.href = cv.current!.toDataURL("image/png"); a.click(); }}><Download className="inline" /> Download HD Poster (PNG)</button></>)}
        </div>)}
      </>)}
    </main>);
}
