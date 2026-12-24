import { PRICE_CENTS, PRICE_CURRENCY, SITE } from "@/lib/config";
import { parseOrder, packOrder } from "@/lib/order";
import { InputError } from "@/lib/portrait";
import { checkoutUrls, getStripe, stripeConfigured } from "@/lib/stripe";

export async function POST(req: Request) {
  if (!stripeConfigured()) {
    return Response.json({ error: "Checkout is not open yet. Please check back soon." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }

  try {
    const order = parseOrder(body);
    const { payload, email } = packOrder(order);
    const urls = checkoutUrls(req);
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      success_url: urls.success,
      cancel_url: urls.cancel,
      metadata: { payload, email },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: PRICE_CURRENCY,
          unit_amount: PRICE_CENTS,
          product_data: { name: `${SITE} portrait`, description: "One graphite soulmate portrait, delivered by email." },
        },
      }],
    });
    if (!session.url) return Response.json({ error: "Could not start checkout." }, { status: 502 });
    return Response.json({ url: session.url });
  } catch (e) {
    if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
    console.error("checkout failed:", (e as Error).message);
    return Response.json({ error: "We couldn't start checkout. Please try again." }, { status: 502 });
  }
}
