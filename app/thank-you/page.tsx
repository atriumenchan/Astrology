import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Nav, Footer } from "@/components/SiteChrome";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { FulfillOrder } from "./FulfillOrder";

export const metadata: Metadata = { title: "Thank you | AI Astrology Sketch" };

async function ThankYouStatus({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const raw = (await searchParams).session_id;
  const sessionId = Array.isArray(raw) ? raw[0] : raw;

  if (!sessionId || !stripeConfigured()) {
    return (
      <>
        <h1 className="lp-h2">We couldn&rsquo;t confirm this payment.</h1>
        <p className="lp-lead">If you were charged, contact us and we will check the order.</p>
        <p><Link href="/start" className="btn auto">Back to checkout</Link></p>
      </>
    );
  }

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return (
        <>
          <h1 className="lp-h2">Payment is not complete yet.</h1>
          <p className="lp-lead">If you cancelled checkout, you can try again whenever you are ready.</p>
          <p><Link href="/start" className="btn auto">Return to checkout</Link></p>
        </>
      );
    }
    const email = session.customer_details?.email || session.customer_email || session.metadata?.email || "your email";
    return (
      <>
        <p className="eyebrow">Order complete</p>
        <h1 className="lp-h2">Your portrait is on its way.</h1>
        <p className="lp-lead">We&rsquo;ve confirmed payment for <b>{email}</b>.</p>
        <FulfillOrder sessionId={sessionId} />
        <p style={{ marginTop: 24 }}><Link href="/" className="btn auto">Back to home</Link></p>
      </>
    );
  } catch {
    return (
      <>
        <h1 className="lp-h2">We couldn&rsquo;t confirm this payment.</h1>
        <p className="lp-lead">If you were charged, contact us and we will check the order.</p>
        <p><Link href="/" className="btn auto">Back to home</Link></p>
      </>
    );
  }
}

export default function Page({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  return (
    <>
      <Nav />
      <main className="legal">
        <div className="wrap legal-in">
          <Suspense fallback={<p className="lp-lead">Confirming your payment…</p>}>
            <ThankYouStatus searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
