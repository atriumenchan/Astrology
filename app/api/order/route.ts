import { fulfillOrder, parseOrder, unpackOrder } from "@/lib/order";
import { InputError } from "@/lib/portrait";
import { getStripe, stripeConfigured } from "@/lib/stripe";

export const maxDuration = 120;

/**
 * Fulfills a paid Stripe Checkout session, or accepts a local test order when PAYMENT_MODE=test
 * and Stripe is not configured.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }

  try {
    if (typeof body.session_id === "string" && body.session_id) {
      if (!stripeConfigured()) return Response.json({ error: "Checkout is not open yet. Please check back soon." }, { status: 503 });
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(body.session_id);
      if (session.payment_status !== "paid") {
        return Response.json({ error: "Payment is not complete yet." }, { status: 402 });
      }
      if (session.metadata?.fulfilled === "1") return Response.json({ ok: true, delivered: session.metadata.delivered === "1" });

      const order = unpackOrder(session.metadata?.payload);
      const result = await fulfillOrder(order);
      await stripe.checkout.sessions.update(session.id, {
        metadata: { ...session.metadata, fulfilled: "1", delivered: result.delivered ? "1" : "0" },
      });
      return Response.json({ ok: true, delivered: result.delivered });
    }

    if (process.env.PAYMENT_MODE !== "test" || stripeConfigured()) {
      return Response.json({ error: "Checkout is not open yet. Please check back soon." }, { status: 503 });
    }

    const order = parseOrder(body);
    const result = await fulfillOrder(order);
    return Response.json({ ok: true, delivered: result.delivered });
  } catch (e) {
    if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
    console.error("order failed:", (e as Error).message);
    return Response.json({ error: "We couldn't finish your portrait. Please try again." }, { status: 502 });
  }
}
