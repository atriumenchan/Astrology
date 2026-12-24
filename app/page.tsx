import Link from "next/link";
import { Nav, Footer } from "@/components/SiteChrome";
import { Starfield } from "@/components/Starfield";
import { PRICE } from "@/lib/config";

const STEPS = [
  ["01", "Your star sign", "Choose your sign from all 12, including Aries, then confirm your birthday."],
  ["02", "Mercury and preferences", "Pick your Mercury sign, who you are interested in, and your background."],
  ["03", "A few personal details", "Relationship status, first name, and the email for delivery."],
  ["04", "Your portrait by email", "Each portrait is drawn to order and delivered to your inbox within 8 to 12 hours of payment."],
];
const PORTRAITS = ["s1", "s2", "s3", "s4", "s5"];
const FAQ = [
  ["How does astrology shape the portrait?", "We use your date of birth and your answers to read the qualities that suit you, then draw the person those point to: their look, age and character."],
  ["Is the portrait a real person?", "No. The portrait is generated artwork of an imagined adult, drawn from the preferences you choose."],
  ["How long does it take?", "Each portrait is drawn to order, so please allow 8 to 12 hours after payment. It arrives in your inbox, and we don't show it on the website."],
  ["How do I receive my portrait?", "By email only. After payment we create your portrait and send it to the address you enter. Nothing is revealed on the website, so please double-check your email."],
  ["Which birth details do I need?", "Your star sign, Mercury sign, and date of birth. Birth time and place are not used. You must be 18 or older."],
  ["What does it cost?", `A single one-time payment of ${PRICE} per portrait. There is no subscription and no account to create.`],
  ["What if I don't receive it?", "If it hasn't arrived after 12 hours, check your spam folder first. Then contact us using the details in our Terms & Agreements and we will resolve it."],
  ["What happens to my data?", "We use your date of birth and answers to create the portrait and your email address to deliver it. See the Privacy page for details."],
];

export default function Home() {
  return (
    <>
      <Nav onLanding />
      <main>
        {/* Hero */}
        <section className="hero">
          <Starfield />
          <div className="wrap hero-in">
            <div className="hero-copy">
              <p className="eyebrow">✦ Astrological portraits</p>
              <h1 className="lp-h1">A graphite portrait of your soulmate, drawn from the stars.</h1>
              <p className="lp-lead">Share your birth date and a few preferences. We use astrology to draw your soulmate as a pencil portrait, delivered to your inbox.</p>
              <div className="hero-cta">
                <Link href="/start" className="btn auto lg">Get my portrait <img src="/design/arrow.svg" alt="" width={18} height={18} /></Link>
                <span className="hero-price"><b>{PRICE}</b> one-time &middot; no subscription</span>
              </div>
              <ul className="trust">
                <li>Takes about two minutes</li><li>Delivered in 8 to 12 hours</li><li>Adults 18+</li>
              </ul>
            </div>
            <div className="hero-art" aria-hidden={false}>
              <figure className="plate p1"><img src="/samples/s3.jpg" alt="Graphite pencil portrait of a man with long locs" /></figure>
              <figure className="plate p2"><img src="/samples/s1.jpg" alt="Graphite pencil portrait of a woman with shoulder-length hair" /></figure>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="band" id="how">
          <div className="wrap">
            <p className="eyebrow">How it works</p>
            <h2 className="lp-h2">From birth date to portrait in four steps.</h2>
            <ol className="steps">
              {STEPS.map(([n, t, d]) => (
                <li key={n}><span className="step-n">{n}</span><h3>{t}</h3><p>{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        {/* Gallery */}
        <section className="band alt" id="portraits">
          <Starfield density={70} />
          <div className="wrap">
            <p className="eyebrow">✦ The portraits</p>
            <h2 className="lp-h2">Hand-drawn in feel, different every time.</h2>
            <p className="lp-lead narrow">Every portrait is drawn for you from your birth date, your preferences and your answers. Ages, heritage, hair and expression all change with what you choose.</p>
            <div className="gallery">
              {PORTRAITS.map((f) => (
                <figure className="plate" key={f}><img src={`/samples/${f}.jpg`} alt="Graphite pencil portrait" loading="lazy" /></figure>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="band" id="pricing">
          <div className="wrap price-in">
            <div>
              <p className="eyebrow">Pricing</p>
              <h2 className="lp-h2">One portrait. One simple price.</h2>
              <p className="lp-lead">Pay once and receive your portrait by email within 8 to 12 hours. No subscription, no account, nothing to cancel.</p>
            </div>
            <div className="price-card">
              <div className="price-top"><span className="price-name">Your soulmate portrait</span><span className="price-amt">{PRICE}</span></div>
              <ul className="price-list">
                <li>A full-size graphite portrait of your soulmate (PNG)</li>
                <li>Drawn to order and delivered to your inbox within 8 to 12 hours</li>
                <li>Drawn from your birth date, preferences and answers</li>
              </ul>
              <Link href="/start" className="btn">Get my portrait</Link>
              <p className="fine">Secure checkout &middot; one-time payment</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="band alt" id="faq">
          <div className="wrap faq-in">
            <div><p className="eyebrow">Questions</p><h2 className="lp-h2">Good to know.</h2></div>
            <div className="faq">
              {FAQ.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="final">
          <Starfield density={60} />
          <div className="wrap final-in">
            <h2 className="lp-h2 light">Meet the person the stars drew for you.</h2>
            <Link href="/start" className="btn auto lg inv">Get my portrait <img src="/design/arrow.svg" alt="" width={18} height={18} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
