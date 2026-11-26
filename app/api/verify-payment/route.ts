import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import Razorpay from "razorpay";
export async function POST(req: NextRequest) {
  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = await req.json().catch(() => ({}));
  if (!o || !p || !s) return NextResponse.json({ ok: false }, { status: 400 });
  const exp = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${o}|${p}`).digest("hex");
  const a = Buffer.from(exp), b = Buffer.from(String(s));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return NextResponse.json({ ok: false }, { status: 400 });
  const rz = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
  const order = await rz.orders.fetch(o);
  return NextResponse.json({ ok: true, plan: (order.notes as any)?.plan });
}
