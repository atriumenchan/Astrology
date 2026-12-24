import Stripe from "stripe";

export const stripeConfigured = () =>
  !!(process.env.STRIPE_SECRET_KEY || process.env.STRIPE_RESTRICTED_KEY);

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_RESTRICTED_KEY;
  if (!key) throw new Error("Stripe is not configured.");
  return new Stripe(key);
}

/** Prefer the current request origin so preview deploys and localhost both return to themselves. */
export function appOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) return origin.replace(/\/$/, "");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || (host?.includes("localhost") ? "http" : "https");
  if (host) return `${proto}://${host}`.replace(/\/$/, "");
  const cancel = process.env.STRIPE_CANCEL_URL;
  if (cancel) return cancel.replace(/\/$/, "");
  return "http://localhost:3000";
}

export function checkoutUrls(req: Request) {
  const origin = appOrigin(req);
  return {
    success: `${origin}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
    cancel: `${origin}/start`,
  };
}
