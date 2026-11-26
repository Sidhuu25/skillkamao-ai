"use client";
import { useEffect, useRef, useState } from "react";
import { Sparkles, Globe, Palette, Volume2, Pause, Square, Lock, Download, Check, ChevronDown, ArrowRight, Send, Share2, Zap, BadgeCheck } from "lucide-react";
import confetti from "canvas-confetti";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

const TRACKS = {
  t1: {
    title: "AI Website Design & Digital Marketing", icon: Globe,
    outcome: "Build and launch client-ready websites and ad campaigns using AI.",
    tools: ["Claude", "Groq", "WordPress", "Shopify", "Meta Ads"],
    lessons: [
      ["Build a Client Website with AI", "Step 1: Write down the client's business name, city and niche. Step 2: Ask Claude for a single-page website with a hero section, services, testimonials and a WhatsApp button. Step 3: Save the code and preview it in your browser. Step 4: Try it yourself in the Live AI Studio below."],
      ["Domains and Hosting with Hostinger", "Step 1: Choose a hosting plan on Hostinger. Step 2: Register or connect the client's domain. Step 3: Upload your site files through the file manager. Step 4: Send the client the live link and a short walkthrough."],
      ["WordPress and Shopify Essentials", "Step 1: Install WordPress and pick a lightweight theme. Step 2: Create a Shopify store and add five products with clear photos. Step 3: Connect payments and a WhatsApp contact button. Step 4: Test the full checkout on your phone."],
      ["Launching Meta Ads", "Step 1: Set up a Meta Business Manager account. Step 2: Target a three to five kilometre radius around the client's location. Step 3: Start with a small daily budget and test two creatives. Step 4: Review results after three days and keep the winner."],
      ["Pitching and Delivering to Clients", "Step 1: Find local businesses with weak or missing websites. Step 2: Build a quick demo and share it. Step 3: Agree on scope and take an advance. Step 4: Deliver on time and ask for a testimonial."],
    ],
  },
  t2: {
    title: "AI Graphic Design & Viral Reels", icon: Palette,
    outcome: "Create scroll-stopping posters, logos and reels that local brands pay for.",
    tools: ["Canva", "CapCut", "Claude"],
    lessons: [
      ["Posters and Reel Scripts with AI", "Step 1: Note the shop name and its current offer. Step 2: Generate a 30-second reel script with a hook, body and call to action. Step 3: Create a promotional poster in the Live AI Studio below. Step 4: Download it as a PNG and share it with the client."],
      ["Logos and Posters in Canva AI", "Step 1: Open Canva and start with Magic Design. Step 2: Set the client's brand colours and fonts. Step 3: Adjust the layout for Instagram and WhatsApp. Step 4: Export as PNG."],
      ["Editing Reels in CapCut", "Step 1: Import your clips and trim the dead air. Step 2: Add auto captions and correct them. Step 3: Cut on the beat of the music. Step 4: Export in vertical 1080p."],
      ["Viral Hook Formulas", "Step 1: Open with a question, a bold claim or a surprising result in the first three seconds. Step 2: Keep one idea per reel. Step 3: End with one clear call to action. Step 4: Test three hooks for the same offer."],
      ["Packaging and Delivering Creative Work", "Step 1: Build a starter package of posters and a reel. Step 2: Present it with simple before and after examples. Step 3: Confirm pricing in writing. Step 4: Deliver source files after payment."],
    ],
  },
} as const;
type TK = keyof typeof TRACKS;

const FAQ = [
  ["Do I need prior experience?", "No. The lessons are step-by-step and built for beginners. You practise on real tools from the first lesson."],
  ["What do I get for free?", "Lesson 1 of each track, including the Live AI Studio, is completely free with no sign-up required."],
  ["What does the ₹49 course unlock?", "Lessons 2 to 5 in both tracks, plus unlimited access to the voice guide and Live AI Studio."],
  ["What is the ₹59 Agency Partner Pass?", "It unlocks the AI Client Pitch Generator and the direct lead submission form so you can bring local clients and earn a commission on completed projects."],
  ["How much can I earn?", "Earnings depend on your effort, your clients and your market. Figures shown are examples, not guarantees. Results vary based on effort."],
];

const THEMES = [["#4f46e5", "#10b981"], ["#be123c", "#f59e0b"], ["#0f172a", "#38bdf8"]];

async function pay(plan: "course" | "partner", done: () => void) {
  const o = await (await fetch("/api/create-order", { method: "POST", body: JSON.stringify({ plan }) })).json();
  if (!o.orderId) return alert("Could not start the payment. Please try again.");
  await new Promise<void>((res) => {
    if ((window as any).Razorpay) return res();
    const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => res(); document.body.appendChild(s);
  });
  new (window as any).Razorpay({
    key: o.keyId, order_id: o.orderId, amount: o.amount, currency: "INR", name: "SkillKamao.ai",
    handler: async (r: any) => {
      const v = await (await fetch("/api/verify-payment", { method: "POST", body: JSON.stringify(r) })).json();
      if (v.ok && v.plan === plan) { done(); confetti({ particleCount: 150, spread: 80 }); } else alert("Payment could not be verified.");
    },
  }).open();
}

async function api(type: string, input: string) {
  const r = await fetch("/api/generate", { method: "POST", body: JSON.stringify({ type, input }) });
  return r.json();
}

export default function Home() {
  const [view, setView] = useState<"home" | "class" | "partner">("home");
  const [track, setTrack] = useState<TK>("t1");
  const [lesson, setLesson] = useState(0);
  const [paid, setPaid] = useState(false);
  const [partner, setPartner] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<any>(null);
  const [code, setCode] = useState(false);
  const [theme, setTheme] = useState(0);
  const [faq, setFaq] = useState<number | null>(0);
  const [pInput, setPInput] = useState("");
  const [pOut, setPOut] = useState<any>(null);
  const [pBusy, setPBusy] = useState(false);
  const [lead, setLead] = useState({ student: "", upi: "", client: "", phone: "", service: "Website", budget: "" });
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => { setPaid(localStorage.getItem("sk_course") === "1"); setPartner(localStorage.getItem("sk_partner") === "1"); }, []);
  useEffect(() => { setOut(null); setInput(""); setCode(false); if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }, [lesson, track, view]);
  useEffect(() => {
    if (track !== "t2" || !out?.headline || !cv.current) return;
    const c = cv.current, x = c.getContext("2d")!; c.width = 800; c.height = 1000;
    const g = x.createLinearGradient(0, 0, 800, 1000); g.addColorStop(0, THEMES[theme][0]); g.addColorStop(1, THEMES[theme][1]);
    x.fillStyle = g; x.fillRect(0, 0, 800, 1000); x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "bold 64px sans-serif"; x.fillText(String(out.headline).slice(0, 24), 400, 300);
    x.font = "bold 110px sans-serif"; x.fillText(String(out.offer).slice(0, 14), 400, 520);
    x.font = "40px sans-serif"; x.fillText(String(out.tagline).slice(0, 40), 400, 680); x.fillText(input.slice(0, 30), 400, 900);
  }, [out, track, input, theme]);

  const speak = (t: string) => {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t);
    const vs = speechSynthesis.getVoices(); const v = vs.find((v) => v.lang === "en-IN") || vs.find((v) => v.lang.startsWith("en"));
    if (v) { u.voice = v; u.lang = v.lang; } speechSynthesis.speak(u);
  };
  const gen = async () => { setBusy(true); setOut(null); setOut(await api(track === "t1" ? "website" : "reel", input)); setBusy(false); };
  const genPitch = async () => { setPBusy(true); setPOut(null); setPOut(await api("pitch", pInput)); setPBusy(false); };
  const unlock = () => pay("course", () => { localStorage.setItem("sk_course", "1"); setPaid(true); });
  const unlockPartner = () => pay("partner", () => { localStorage.setItem("sk_partner", "1"); setPartner(true); });
  const submitLead = (e: React.FormEvent) => {
    e.preventDefault();
    const m = `New Client Lead%0A%0APartner: ${lead.student}%0AUPI: ${lead.upi}%0AClient: ${lead.client}%0AClient phone: ${lead.phone}%0AService: ${lead.service}%0ABudget: ${lead.budget}`;
    window.open(`https://wa.me/${WA}?text=${m.replace(/%0A/g, "%0A")}`, "_blank");
  };
  const open = (t: TK, l = 0) => { setTrack(t); setLesson(l); setView("class"); window.scrollTo(0, 0); };

  const cta = "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-semibold text-base transition active:scale-95";
  const primary = cta + " bg-emerald-400 text-zinc-950 hover:bg-emerald-300 shadow-lg shadow-emerald-500/20";
  const ghost = cta + " border border-white/15 bg-white/5 text-white hover:bg-white/10";
  const field = "w-full rounded-xl bg-zinc-900/80 border border-white/10 px-4 py-3.5 text-white placeholder-zinc-500 outline-none focus:border-emerald-400";
  const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-5";

  const T = TRACKS[track], [lTitle, lText] = T.lessons[lesson], locked = lesson > 0 && !paid;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <button onClick={() => setView("home")} className="text-lg font-bold tracking-tight">SkillKamao<span className="text-emerald-400">.ai</span></button>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300 sm:inline-flex"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />Live AI Playground</span>
            <button onClick={() => setView("partner")} className={`rounded-lg px-4 py-2 text-sm font-medium ${view === "partner" ? "bg-indigo-500 text-white" : "bg-white/5 text-zinc-200 hover:bg-white/10"}`}>Partner Portal</button>
          </div>
        </div>
      </nav>

      {view === "home" && (
        <main>
          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.22),transparent_60%)]" />
            <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-14 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-zinc-300"><BadgeCheck size={14} className="text-emerald-400" />Trusted by 2,400+ Aspiring Freelancers</span>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">Master High-Income AI Skills &amp; Earn Up to <span className="bg-gradient-to-r from-emerald-300 to-indigo-400 bg-clip-text text-transparent">₹1,500+</span> Per Client</h1>
              <p className="mx-auto mt-5 max-w-xl text-lg text-zinc-400">Learn practical, in-demand skills in minutes, practise with live AI tools, and start serving local businesses from home.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button className={primary} onClick={() => open("t1")}>Try Lesson 1 Free <ArrowRight size={18} /></button>
                <button className={ghost} onClick={() => setView("partner")}>Explore Partner Program</button>
              </div>
              <p className="mt-4 text-xs text-zinc-500">No sign-up needed. Earnings are illustrative. Results vary based on effort.</p>
            </div>
          </section>

          <section className="mx-auto grid max-w-5xl gap-4 px-4 md:grid-cols-2">
            {(Object.keys(TRACKS) as TK[]).map((k) => { const t = TRACKS[k], Icon = t.icon; return (
              <div key={k} className={card + " flex flex-col"}>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300"><Icon size={22} /></div>
                <h3 className="text-xl font-bold">{t.title}</h3>
                <p className="mt-2 text-zinc-400">{t.outcome}</p>
                <div className="mt-4 flex flex-wrap gap-2">{t.tools.map((x) => <span key={x} className="rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-300">{x}</span>)}</div>
                <p className="mt-4 text-sm text-zinc-500">5 practical lessons · Lesson 1 free</p>
                <button className={primary + " mt-5"} onClick={() => open(k)}>Start Track <ArrowRight size={18} /></button>
              </div>); })}
          </section>

          <section className="mx-auto mt-20 max-w-5xl px-4">
            <h2 className="text-center text-3xl font-bold tracking-tight">How It Works</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[["1", "Learn in 30 minutes", "Follow hands-on lessons and practise live with AI tools. Full course access is ₹49."], ["2", "Unlock the Partner Pass", "Get the AI Client Pitch Generator and lead submission tools for ₹59."], ["3", "Bring clients, earn commission", "Introduce local businesses and earn 30% commission per completed project."]].map(([n, h, d]) => (
                <div key={n} className={card}><div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400 font-bold text-zinc-950">{n}</div><h3 className="font-semibold">{h}</h3><p className="mt-1 text-sm text-zinc-400">{d}</p></div>))}
            </div>
            <p className="mt-4 text-center text-xs text-zinc-500">Results vary based on effort. Earning figures are examples, not guarantees.</p>
          </section>

          <section className="mx-auto my-20 max-w-2xl px-4">
            <h2 className="text-center text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
            <div className="mt-8 space-y-3">{FAQ.map(([q, a], i) => (
              <div key={q} className={card + " !p-0 overflow-hidden"}>
                <button className="flex w-full items-center justify-between px-5 py-4 text-left font-medium" onClick={() => setFaq(faq === i ? null : i)}>{q}<ChevronDown size={18} className={`shrink-0 transition ${faq === i ? "rotate-180" : ""}`} /></button>
                {faq === i && <p className="px-5 pb-4 text-sm text-zinc-400">{a}</p>}
              </div>))}</div>
          </section>
          <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">© SkillKamao.ai · Results vary based on effort.</footer>
        </main>
      )}

      {view === "class" && (
        <main className="mx-auto max-w-2xl space-y-5 px-4 py-8">
          <div className="flex gap-2">{(Object.keys(TRACKS) as TK[]).map((k) => (
            <button key={k} onClick={() => open(k)} className={`flex-1 rounded-xl px-3 py-3 text-sm font-medium ${track === k ? "bg-indigo-500 text-white" : "bg-white/5 text-zinc-300"}`}>{k === "t1" ? "Website & Marketing" : "Graphics & Reels"}</button>))}</div>
          <div className="flex gap-2 overflow-x-auto pb-1">{T.lessons.map((_, i) => (
            <button key={i} onClick={() => setLesson(i)} className={`shrink-0 rounded-lg px-4 py-2 text-sm ${i === lesson ? "bg-emerald-400 font-semibold text-zinc-950" : "bg-white/5 text-zinc-300"}`}>{i > 0 && !paid && <Lock size={13} className="mr-1 inline" />}Lesson {i + 1}</button>))}</div>
          <h2 className="text-2xl font-bold tracking-tight">{lTitle}</h2>
          {locked ? (
            <div className={card + " space-y-4 text-center"}>
              <Lock className="mx-auto text-emerald-400" />
              <p className="text-zinc-300">Unlock Lessons 2 to 5, the voice guide and unlimited Live AI Studio access.</p>
              <button className={primary + " w-full"} onClick={unlock}>Unlock Full Course + Live AI Tools – ₹49</button>
            </div>
          ) : (<>
            <p className="leading-relaxed text-zinc-300">{lText}</p>
            <div className="flex gap-2">
              <button className={primary + " flex-1"} onClick={() => speak(lText)}><Volume2 size={18} />Listen to Lesson</button>
              <button className={ghost + " !px-4"} aria-label="Pause" onClick={() => speechSynthesis.pause()}><Pause size={18} /></button>
              <button className={ghost + " !px-4"} aria-label="Stop" onClick={() => speechSynthesis.cancel()}><Square size={18} /></button>
            </div>
            {lesson === 0 && (
              <div className={card + " space-y-3"}>
                <div className="flex items-center gap-2 font-semibold"><Sparkles size={18} className="text-emerald-400" />Live AI Studio</div>
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={track === "t1" ? "e.g. Sharma Gym, Delhi" : "e.g. Glow Salon – 50% Off"} className={field} />
                <button disabled={busy || !input.trim()} className={primary + " w-full disabled:opacity-50"} onClick={gen}>{busy ? "Generating..." : track === "t1" ? "Generate Live Website & Ad" : "Generate Poster & Reel Script"}</button>
                {out?.error && <p className="text-sm text-red-400">{out.error}</p>}
                {track === "t1" && out?.html && (<>
                  <button className="text-sm text-emerald-300 underline" onClick={() => setCode(!code)}>{code ? "Show Preview" : "View Code"}</button>
                  {code ? <pre className="max-h-80 overflow-auto rounded-xl bg-zinc-900 p-3 text-xs">{out.html}</pre> : <iframe sandbox="" srcDoc={out.html} title="Website preview" className="h-96 w-full rounded-xl bg-white" />}
                  <div className="rounded-xl bg-zinc-900 p-4 text-sm"><div className="mb-1 font-semibold text-emerald-300">Meta Ad Copy</div><p className="whitespace-pre-wrap text-zinc-300">{out.ad}</p></div>
                </>)}
                {track === "t2" && out?.hook && (<>
                  <div className="rounded-xl bg-zinc-900 p-4 text-sm"><div className="mb-1 font-semibold text-emerald-300">30-Second Reel Script</div><p className="whitespace-pre-wrap text-zinc-300"><b>Hook:</b> {out.hook}{"\n"}<b>Body:</b> {out.body}{"\n"}<b>CTA:</b> {out.cta}</p></div>
                  <div className="flex gap-2">{THEMES.map((t, i) => <button key={i} aria-label={`Theme ${i + 1}`} onClick={() => setTheme(i)} className={`h-9 w-9 rounded-full border-2 ${theme === i ? "border-white" : "border-transparent"}`} style={{ background: `linear-gradient(135deg, ${t[0]}, ${t[1]})` }} />)}</div>
                  <canvas ref={cv} className="w-full rounded-xl" />
                  <button className={primary + " w-full"} onClick={() => { const a = document.createElement("a"); a.download = "poster.png"; a.href = cv.current!.toDataURL("image/png"); a.click(); }}><Download size={18} />Download HD Poster (PNG)</button>
                </>)}
              </div>
            )}
            {lesson > 0 && lesson < 4 && <button className={ghost + " w-full"} onClick={() => setLesson(lesson + 1)}>Next Lesson <ArrowRight size={18} /></button>}
          </>)}
        </main>
      )}

      {view === "partner" && (
        <main className="mx-auto max-w-2xl space-y-5 px-4 py-8">
          <h2 className="text-3xl font-bold tracking-tight">Partner Portal</h2>
          {!partner ? (
            <div className={card + " space-y-4"}>
              <h3 className="text-xl font-semibold">Certified Agency Partner Pass – ₹59</h3>
              <ul className="space-y-2 text-sm text-zinc-300">{["AI Client Pitch Generator for WhatsApp and cold calls", "Direct WhatsApp lead submission form", "Shareable Partner Badge", "30% commission on completed client projects"].map((x) => <li key={x} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-emerald-400" />{x}</li>)}</ul>
              <button className={primary + " w-full"} onClick={unlockPartner}><Zap size={18} />Unlock Your Agency Partner ID</button>
              <p className="text-xs text-zinc-500">Results vary based on effort. Commission applies to completed, paid projects.</p>
            </div>
          ) : (<>
            <div className={card + " space-y-3"}>
              <h3 className="font-semibold">AI Client Pitch Generator</h3>
              <input value={pInput} onChange={(e) => setPInput(e.target.value)} placeholder="Business type, e.g. Dentist, Cafe, Coaching Center" className={field} />
              <button disabled={pBusy || !pInput.trim()} className={primary + " w-full disabled:opacity-50"} onClick={genPitch}>{pBusy ? "Generating..." : "Generate Pitch"}</button>
              {pOut?.error && <p className="text-sm text-red-400">{pOut.error}</p>}
              {pOut?.whatsapp && <div className="space-y-3 text-sm"><div className="rounded-xl bg-zinc-900 p-4"><div className="mb-1 font-semibold text-emerald-300">WhatsApp Message</div><p className="whitespace-pre-wrap text-zinc-300">{pOut.whatsapp}</p></div><div className="rounded-xl bg-zinc-900 p-4"><div className="mb-1 font-semibold text-emerald-300">Cold Call Script</div><p className="whitespace-pre-wrap text-zinc-300">{pOut.callScript}</p></div></div>}
            </div>
            <form onSubmit={submitLead} className={card + " space-y-3"}>
              <h3 className="font-semibold">Submit a Client Lead</h3>
              <input required className={field} placeholder="Your name" value={lead.student} onChange={(e) => setLead({ ...lead, student: e.target.value })} />
              <input required className={field} placeholder="Your UPI ID for payout" value={lead.upi} onChange={(e) => setLead({ ...lead, upi: e.target.value })} />
              <input required className={field} placeholder="Client name" value={lead.client} onChange={(e) => setLead({ ...lead, client: e.target.value })} />
              <input required type="tel" className={field} placeholder="Client phone" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
              <select className={field} value={lead.service} onChange={(e) => setLead({ ...lead, service: e.target.value })}>{["Website", "Marketing", "Graphics", "Reels"].map((s) => <option key={s}>{s}</option>)}</select>
              <input required className={field} placeholder="Client budget (₹)" value={lead.budget} onChange={(e) => setLead({ ...lead, budget: e.target.value })} />
              <button type="submit" className={primary + " w-full"}><Send size={18} />Send Lead on WhatsApp</button>
            </form>
            <button className={ghost + " w-full"} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("I just became a SkillKamao.ai Agency Partner! Learn practical AI skills here: " + window.location.origin)}`, "_blank")}><Share2 size={18} />Share My Partner Badge on WhatsApp</button>
          </>)}
        </main>
      )}
    </div>
  );
}
