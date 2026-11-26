import { NextRequest, NextResponse } from "next/server";

const hits = new Map<string, number[]>();

const P: Record<string, (a: any) => string> = {
  website: (a) =>
    `Business: ${a.input}. Return ONLY JSON: {"html":"complete single-page mobile-first HTML using <script src=\\"https://cdn.tailwindcss.com\\"></script>: hero, services, testimonials, WhatsApp CTA","ad":"Hinglish Instagram/Facebook ad: headline, primary text, CTA"}`,
  reel: (a) =>
    `Shop & offer: ${a.input}. Return ONLY JSON: {"hook":"","body":"","cta":"","headline":"short poster headline","offer":"offer line","tagline":"short tagline"} for a 30-second Hinglish Instagram Reel.`,
  pitch: (a) =>
    `Local business type: ${a.input}. Return ONLY JSON: {"whatsapp":"Hinglish WhatsApp outreach pitching a Rs 5,000 website or Rs 2,500 ad/poster package","callScript":"Hinglish cold call script"}`,
};

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (recent.length >= 10)
    return NextResponse.json(
      { error: "Limit reached (10/hour). Thodi der baad try karein." },
      { status: 429 }
    );
  recent.push(now);
  hits.set(ip, recent);

  const body = await req.json().catch(() => ({}));
  const make = P[body.type];
  if (!make || typeof body.input !== "string" || !body.input.trim() || body.input.length > 200)
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  // 1 se 10 tak saari Groq API keys load karega aur random order mein try karega taaki load barabar bate
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    .map((i) => process.env[`GROQ_API_KEY_${i}`])
    .filter(Boolean)
    .sort(() => Math.random() - 0.5) as string[];

  for (const key of keys) {
    try {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          response_format: { type: "json_object" },
          temperature: 0.7,
          messages: [
            { role: "system", content: "You output only valid JSON." },
            { role: "user", content: make(body) },
          ],
        }),
      });
      if (!r.ok) continue;
      const j = await r.json();
      return NextResponse.json(JSON.parse(j.choices[0].message.content));
    } catch {
      continue;
    }
  }

  return NextResponse.json(
    { error: "Service busy, please retry in a minute." },
    { status: 503 }
  );
}
