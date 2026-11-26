import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
const AMOUNTS: Record<string, number> = { course: 4900, partner: 5900 };
export async function POST(req: NextRequest) {
  const { plan } = await req.json().catch(() => ({}));
  if (!AMOUNTS[plan]) return NextResponse.json({ error: "Bad plan" }, { status: 400 });
  try {
    const rz = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
    const order = await rz.orders.create({ amount: AMOUNTS[plan], currency: "INR", receipt: `${plan}_${Date.now()}`, notes: { plan } });
    return NextResponse.json({ orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID });
  } catch { return NextResponse.json({ error: "Order failed" }, { status: 500 }); }
}
