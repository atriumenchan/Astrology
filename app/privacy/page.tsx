import type { Metadata } from "next";
import { Nav, Footer } from "@/components/SiteChrome";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy | AI Astrology Sketch" };

export default function Page() {
  return (
    <>
      <Nav />
      <main className="legal">
        <div className="wrap legal-in">
          <p className="eyebrow">Legal</p>
          <h1 className="lp-h2">Privacy</h1>
          <p className="legal-date">Last updated: November 2026</p>
          <section><h2>What we collect</h2><p>Your date of birth, the preferences and quiz answers you choose, and the email address you enter before the quiz.</p></section>
          <section><h2>How we use it</h2><p>To create your portrait, email it to you, and send you a reminder if you leave before finishing. Every message includes a way to unsubscribe. We do not use your date of birth for any other purpose.</p></section>
          <section><h2>Who we share it with</h2><p>We use service providers to process payments, generate the image and send email. They receive only what they need to do that job.</p></section>
          <section><h2>Retention</h2><p>We keep your email address so we can deliver your portrait and follow up on unfinished orders, until you ask us to delete it or unsubscribe. We keep other order information only as long as needed to deliver your portrait, handle support requests and meet legal obligations.</p></section>
          <section><h2>Age</h2><p>The service is for adults. If you are under 18 we stop at the date-of-birth step and do not store your date.</p></section>
          <section><h2>Your rights</h2><p>You can ask us to access, correct or delete the information we hold about you by contacting us.</p></section>
          {SUPPORT_EMAIL && <section><h2>Contact</h2><p>Questions or requests: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p></section>}
        </div>
      </main>
      <Footer />
    </>
  );
}
