"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PRICE } from "@/lib/config";
import { sunSign, ageFromDob } from "@/lib/engine/zodiac.js";
import { ZODIAC_SIGNS, RELATIONSHIPS } from "@/lib/engine/quiz.js";

type Step = "sign" | "dob" | "mercury" | "seeking" | "heritage" | "relationship" | "name" | "email" | "details" | "processing" | "preview" | "done" | "under18";
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

const TOTAL_STEPS = 9; // star sign, birth date, mercury, interest, ethnicity, relationship, name, email, checkout

const SEEKING = [["man", "I like Men"], ["woman", "I like Women"], ["either", "I like Both"]] as const;
const HERITAGE = [
  ["european", "White"], ["black", "African American"], ["latino", "Hispanic / Latino"],
  ["native", "Native American"], ["south-asian", "South Asian"], ["east-asian", "East Asian"],
  ["middle-eastern", "Middle Eastern"], ["any", "Prefer not to specify"],
] as const;
function Guide({ text }: { text: string }) {
  return (
    <div className="guide">
      <div className="guide-avatar" aria-hidden="true">✦</div>
      <div>
        <b>Sketch guide</b>
        <p className="chat-bubble">{text}</p>
      </div>
    </div>
  );
}

function SignGrid({ value, onPick, label }: { value: string; onPick: (sign: string) => void; label: string }) {
  return (
    <div className="sign-grid" role="group" aria-label={label}>
      {ZODIAC_SIGNS.map(([name, glyph]) => (
        <button key={name} className="sign-opt" aria-pressed={value === name} onClick={() => onPick(name)}>
          <span className="sign-glyph">{glyph}</span>
          <span>{name}</span>
        </button>
      ))}
    </div>
  );
}
const MSGS = ["Reading your chart\u2026", "Listening to what you told us\u2026", "Sketching the first lines\u2026", "Finding the eyes\u2026", "Shading the face\u2026", "Adding the finishing touches\u2026"];
const STARS: [number, number, number, number][] = [[8,12,6,0],[22,6,4,1.2],[78,9,7,0.6],[90,18,4,2],[64,4,3,0.3],[12,34,4,1.8],[93,40,5,0.9],[4,58,3,2.4],[85,66,4,1.5],[16,82,5,0.4],[72,88,3,2.1],[40,94,4,1],[55,20,3,2.6]];

function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      {STARS.map(([x, y, sz, d], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: sz, height: sz, animationDelay: `${d}s` }} />)}
    </div>
  );
}

function Art({ kind }: { kind: "dob" | "prefs" | "pay" | "done" }) {
  const spark = (x: number, y: number, k = 1) => <path key={`${x}${y}`} d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2z" transform={`translate(${x} ${y}) scale(${k})`} fill="currentColor" stroke="none" />;
  return (
    <svg className="art" width="132" height="88" viewBox="0 0 132 88" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "dob" && (<>
        <circle cx="40" cy="46" r="15" fill="var(--step-bg)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="40" y1="24" x2="40" y2="29" transform={`rotate(${a} 40 46)`} />)}
        <path d="M96 24a22 22 0 1 0 14 38 17 17 0 1 1-14-38z" fill="var(--step-bg)" />
        {spark(70, 20, 0.8)}{spark(120, 20, 0.6)}{spark(64, 70, 0.6)}
      </>)}
      {kind === "prefs" && (<>
        <circle cx="52" cy="46" r="26" fill="var(--step-bg)" />
        <circle cx="80" cy="46" r="26" />
        {spark(66, 46, 1.1)}{spark(20, 16, 0.7)}{spark(116, 74, 0.7)}
      </>)}
      {(kind === "pay" || kind === "done") && (<>
        <rect x="22" y="22" width="88" height="56" rx="4" fill="var(--step-bg)" />
        <path d="M22 28l44 30 44-30" />
        {spark(118, 14, 0.9)}{spark(14, 12, 0.6)}{spark(122, 70, 0.5)}
      </>)}
    </svg>
  );
}

function PortraitDraw() {
  const P = (d: string, delay: number, extra = "") => <path d={d} pathLength={1} className={`pd ${extra}`} style={{ animationDelay: `${delay}s` }} />;
  return (
    <svg className="portrait-draw" viewBox="0 0 200 250" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P("M100 28c-34 0-52 24-50 58 2 36 22 62 50 62s48-26 50-62c2-34-16-58-50-58z", 0)}
      {P("M52 80c4-34 30-52 56-48 24 3 40 20 40 48-10-18-30-26-52-24-20 2-34 12-44 24z", 0.8, "hair")}
      {P("M76 92c6-4 14-4 20 0M104 92c6-4 14-4 20 0", 1.6)}
      {P("M80 104c4-3 10-3 14 0M108 104c4-3 10-3 14 0", 1.9)}
      {P("M100 108c-2 12-4 20-6 26 4 3 10 3 14 0", 2.3)}
      {P("M84 142c10 8 22 8 32 0", 2.7)}
      {P("M82 146c0 12-2 22-6 30M118 146c0 12 2 22 6 30", 3.1)}
      {P("M14 246c4-38 34-62 62-70 12 8 36 8 48 0 28 8 58 32 62 70", 3.4)}
      {P("M36 120c-4 20 0 50 12 70M164 120c4 20 0 50-12 70", 4, "hair")}
    </svg>
  );
}

function Header({ onBack, right, title }: { onBack?: () => void; right?: string; title?: string }) {
  return (
    <div className="header">
      <button className="back" onClick={onBack} aria-label="Back">
        <img src="/design/back.svg" alt="" width={20} height={20} />
      </button>
      {title ? <div className="title">{title}</div> : <span className="step-count">{right}</span>}
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL_STEPS} aria-valuenow={step}><i style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} /></div>;
}

export default function Flow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("sign");
  const [m, setM] = useState(""); const [d, setD] = useState(""); const [y, setY] = useState("");
  const [seeking, setSeeking] = useState("woman");
  const [ageBand, setAgeBand] = useState("25-34");
  const [heritage, setHeritage] = useState("any");
  const [skinTone, setSkinTone] = useState("");
  const [facial, setFacial] = useState("");
  const [priorities, setPriorities] = useState<string[]>([]);
  const [quiz] = useState<number[]>([]);
  const [starSign, setStarSign] = useState("");
  const [mercury, setMercury] = useState("");
  const [relationship, setRelationship] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [terms, setTerms] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState("");
  const [msgI, setMsgI] = useState(0);
  const [mode, setMode] = useState<"order" | "preview">("order");
  const [previewOn, setPreviewOn] = useState(false);
  const [previewImg, setPreviewImg] = useState("");

  useEffect(() => {
    if (step !== "processing" || error) return;
    setMsgI(0);
    const t = setInterval(() => setMsgI((i) => (i + 1) % MSGS.length), 3200);
    return () => clearInterval(t);
  }, [step, error]);

  useEffect(() => {
    if (step !== "details") return;
    fetch("/api/preview").then((r) => r.json()).then((d) => setPreviewOn(!!d.enabled)).catch(() => setPreviewOn(false));
  }, [step]);

  const pad = (s: string) => s.padStart(2, "0");
  const iso = `${y}-${pad(m)}-${pad(d)}`;
  let sign = "";
  let dateError = "";
  if (m && d && y.length === 4) {
    try {
      const yr = Number(y);
      if (yr < 1900 || new Date(iso) > new Date()) throw new Error("range");
      sign = String(sunSign(iso));
    } catch { dateError = "Please enter a real date of birth."; }
  }

  function resetAll() {
    setPreviewImg(""); setM(""); setD(""); setY(""); setSeeking("woman"); setAgeBand("25-34"); setHeritage("any"); setSkinTone("");
    setFacial(""); setPriorities([]); setError(""); setEmail(""); setTerms(false); setEmailTouched(false);
    setStarSign(""); setMercury(""); setRelationship(""); setFirstName("");
  }

  function continueFromDob() {
    if (ageFromDob(iso) < 18) { resetAll(); setStep("under18"); return; }
    if (!starSign && sign) setStarSign(sign);
    const age = ageFromDob(iso);
    setAgeBand(age < 25 ? "18-24" : age < 35 ? "25-34" : age < 45 ? "35-44" : age < 55 ? "45-54" : "55+");
    setStep("mercury");
  }

  const emailValid = EMAIL_RE.test(email.trim()) && email.trim().length <= 254;

  function saveLeadAndStartQuiz() {
    fetch("/api/lead", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }), keepalive: true,
    }).catch(() => {});
    setStep("details");
  }

  async function placeOrder() {
    setMode("order"); setStep("processing"); setError("");
    try {
      const payload = { dob: iso, seeking, ageBand, heritage, skinTone, facial: seeking === "woman" ? "" : facial, priorities, quiz, sign: starSign || sign, mercury, relationship, name: firstName.trim(), email: email.trim(), terms };
      const checkout = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const checkoutData = await checkout.json();
      if (checkout.ok && checkoutData.url) {
        window.location.href = checkoutData.url;
        return;
      }
      if (checkout.status !== 503) throw new Error(checkoutData.error || "Something went wrong.");

      const res = await fetch("/api/order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStep("done");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  // Testing only: shows the portrait on screen. The server refuses unless PREVIEW_ENABLED=true.
  async function runPreview() {
    setMode("preview"); setStep("processing"); setError("");
    try {
      const res = await fetch("/api/preview", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dob: iso, seeking, ageBand, heritage, skinTone, facial: seeking === "woman" ? "" : facial, priorities, quiz, sign: starSign || sign, mercury, relationship, name: firstName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setPreviewImg(data.image); setStep("preview");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  /* ---------- screens ---------- */
  if (step === "under18") {
    return (
      <div className="app" key="u18"><div className="screen t-dob"><Sky />
        <main className="main"><div className="inner center">
          <h1 className="h1 m">Sorry, this one is for adults.</h1>
          <p className="lead">You must be 18 or older to use AI Astrology Sketch. We haven&rsquo;t stored your date.</p>
          <button className="btn ghost" onClick={() => { resetAll(); setStep("sign"); }}>Start over</button>
        </div></main>
      </div></div>
    );
  }

  if (step === "sign") {
    return (
      <div className="app" key="sign"><div className="screen t-dob"><Sky />
        <Header onBack={() => router.push("/")} title="Your star sign" />
        <main className="main tight"><div className="inner">
          <Progress step={1} />
          <Guide text="Answer these quick questions so we can draw an accurate sketch." />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 1 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>Select your star sign</h1>
          <p className="lead" style={{ fontSize: 14, lineHeight: "24px" }}>Choose from all 12 signs, including Aries.</p>
          <SignGrid value={starSign} onPick={(s) => { setStarSign(s); setTimeout(() => setStep("dob"), 180); }} label="Star sign" />
        </div></main>
      </div></div>
    );
  }

  if (step === "dob") {
    const ready = !!sign;
    return (
      <div className="app" key="dob"><div className="screen t-dob"><Sky />
        <Header onBack={() => setStep("sign")} title="Your birthday" />
        <main className="main tight"><div className="inner">
          <Art kind="dob" />
          <Progress step={2} />
          <Guide text="Your date of birth helps confirm your chart." />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 2 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>When were you born?</h1>
          <p className="lead" style={{ fontSize: 14, lineHeight: "24px" }}>Your birth date is all we need to get started.</p>
          <div className="fields">
            {([["Month", "MM", m, setM, 2], ["Day", "DD", d, setD, 2], ["Year", "YYYY", y, setY, 4]] as const).map(([label, ph, val, set, max]) => (
              <div className="field" key={label}>
                <label htmlFor={`dob-${label}`}>{label}</label>
                <input id={`dob-${label}`} inputMode="numeric" autoComplete={label === "Month" ? "bday-month" : label === "Day" ? "bday-day" : "bday-year"}
                  placeholder={ph} maxLength={max} value={val} aria-invalid={!!dateError}
                  onChange={(e) => set(e.target.value.replace(/\D/g, ""))} />
              </div>
            ))}
          </div>
          {dateError && <p className="err" role="alert">{dateError}</p>}
          <div className="note">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#66655f" strokeWidth="1.2"><circle cx="8" cy="8" r="6.5" /><path d="M8 7v4M8 5v.01" strokeLinecap="round" /></svg>
            <span>Your date of birth is used only to draw your portrait.</span>
          </div>
          <button className="btn" disabled={!ready} onClick={continueFromDob}>Continue</button>
          <p className="fine" style={{ marginTop: 16, fontSize: 12 }}>If you&rsquo;re under 18, we&rsquo;ll stop here and won&rsquo;t store your data.</p>
        </div></main>
      </div></div>
    );
  }

  if (step === "mercury") {
    return (
      <div className="app" key="mercury"><div className="screen t-prefs"><Sky />
        <Header onBack={() => setStep("dob")} title="Mercury sign" />
        <main className="main tight"><div className="inner">
          <Progress step={3} />
          <Guide text="Mercury is the sign of how you think and speak. Pick yours from all 12 signs." />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 3 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>What is your Mercury sign?</h1>
          <SignGrid value={mercury} onPick={(s) => { setMercury(s); setTimeout(() => setStep("seeking"), 180); }} label="Mercury sign" />
        </div></main>
      </div></div>
    );
  }

  if (step === "seeking") {
    return (
      <div className="app" key="seeking"><div className="screen t-prefs"><Sky />
        <Header onBack={() => setStep("mercury")} title="Your interest" />
        <main className="main tight"><div className="inner">
          <Progress step={4} />
          <Guide text="Who are you interested in?" />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 4 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>Who are you interested in?</h1>
          <div className="q-opts" role="group" aria-label="Who are you interested in">
            {SEEKING.map(([k, label]) => (
              <button key={k} className="q-opt" aria-pressed={seeking === k} onClick={() => { setSeeking(k); setTimeout(() => setStep("heritage"), 180); }}>{label}</button>
            ))}
          </div>
        </div></main>
      </div></div>
    );
  }

  if (step === "heritage") {
    return (
      <div className="app" key="heritage"><div className="screen t-q0"><Sky />
        <Header onBack={() => setStep("seeking")} title="Ethnic background" />
        <main className="main tight"><div className="inner">
          <Progress step={5} />
          <Guide text="This helps draw your soulmate more accurately." />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 5 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>What is your ethnic background?</h1>
          <div className="grid2" role="group" aria-label="Ethnic background">
            {HERITAGE.map(([k, label]) => (
              <button key={k} className="opt" aria-pressed={heritage === k} onClick={() => setHeritage(k)}>{label}</button>
            ))}
          </div>
          <div className="cta"><button className="btn" onClick={() => setStep("relationship")}>Continue</button></div>
        </div></main>
      </div></div>
    );
  }

  if (step === "relationship") {
    return (
      <div className="app" key="relationship"><div className="screen t-q1"><Sky />
        <Header onBack={() => setStep("heritage")} title="Relationship" />
        <main className="main tight"><div className="inner">
          <Progress step={6} />
          <Guide text="Almost done. What is your relationship status?" />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 6 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>What is your relationship status?</h1>
          <div className="q-opts" role="group" aria-label="Relationship status">
            {RELATIONSHIPS.map(([k, label]) => (
              <button key={k} className="q-opt" aria-pressed={relationship === k} onClick={() => { setRelationship(k); setTimeout(() => setStep("name"), 180); }}>{label}</button>
            ))}
          </div>
        </div></main>
      </div></div>
    );
  }

  if (step === "name") {
    return (
      <div className="app" key="name"><div className="screen t-q2"><Sky />
        <Header onBack={() => setStep("relationship")} title="Your name" />
        <main className="main tight"><div className="inner">
          <Progress step={7} />
          <Guide text="What is your first name? This helps make the reading extra personal." />
          <p className="eyebrow" style={{ marginTop: 18 }}>Step 7 of {TOTAL_STEPS}</p>
          <h1 className="h1 m" style={{ fontSize: 32, lineHeight: "40px" }}>What is your first name?</h1>
          <div className="field">
            <label htmlFor="first-name">First name</label>
            <input id="first-name" autoComplete="given-name" placeholder="First name" value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && firstName.trim()) setStep("email"); }}
              style={{ fontFamily: "var(--sans)", fontSize: 17, textAlign: "left" }} />
          </div>
          <div className="cta"><button className="btn" disabled={!firstName.trim()} onClick={() => setStep("email")}>Continue</button></div>
        </div></main>
      </div></div>
    );
  }

  if (step === "email") {
    const showEmailError = emailTouched && !emailValid;
    return (
      <div className="app" key="email"><div className="screen t-email"><Sky />
        <Header onBack={() => setStep("name")} title="Your email" />
        <main className="main tight"><div className="inner">
          <div className="prog-row"><span className="step-count">Step 8 of {TOTAL_STEPS}</span><span className="step-count">Required</span></div>
          <Progress step={8} />
          <Guide text="Where should we send your portrait?" />
          <h1 className="h1 m" style={{ marginTop: 8 }}>Where should we send your portrait?</h1>
          <p className="lead" style={{ fontSize: 15 }}>Each portrait is drawn to order and emailed to you within 8 to 12 hours of payment. We&rsquo;ll also save your place if you step away.</p>
          <div className="field">
            <label htmlFor="lead-email">Email address</label>
            <input id="lead-email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} onBlur={() => setEmailTouched(true)} aria-invalid={showEmailError}
              onKeyDown={(e) => { if (e.key === "Enter" && emailValid) saveLeadAndStartQuiz(); }}
              style={{ fontFamily: "var(--sans)", fontSize: 17, textAlign: "left" }} />
          </div>
          {showEmailError && <p className="err" role="alert">Please enter a valid email address.</p>}
          <div className="cta" style={{ marginTop: 28 }}>
            <button className="btn" disabled={!emailValid} onClick={saveLeadAndStartQuiz}>Continue</button>
          </div>
          <p className="fine" style={{ marginTop: 14 }}>We&rsquo;ll use your email for your portrait and a reminder if you don&rsquo;t finish. Unsubscribe any time.</p>
        </div></main>
      </div></div>
    );
  }

  if (step === "details") {
    const showEmailError = emailTouched && !emailValid;
    return (
      <div className="app" key="pay"><div className="screen t-pay"><Sky />
        <Header onBack={() => setStep("email")} title="Checkout" />
        <main className="main tight"><div className="inner">
          <div className="prog-row"><span className="step-count">Step 9 of {TOTAL_STEPS}</span><span className="step-count">Final step</span></div>
          <Progress step={9} />
          <Art kind="pay" />
          <h1 className="h1 m" style={{ marginTop: 8 }}>Almost there.</h1>
          <p className="lead" style={{ fontSize: 15 }}>Each portrait is drawn to order and delivered by email within 8 to 12 hours of payment. It is not shown on this page.</p>

          <div className="field" style={{ marginTop: 8 }}>
            <label htmlFor="email">Send my portrait to</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} onBlur={() => setEmailTouched(true)} aria-invalid={showEmailError}
              style={{ fontFamily: "var(--sans)", fontSize: 17, textAlign: "left" }} />
          </div>
          {showEmailError && <p className="err" role="alert">Please enter a valid email address.</p>}

          <div className="order">
            <div className="order-row"><span>{firstName.trim() || "Your"} chart and answers</span><b>{starSign || sign || "Complete"}</b></div>
            <div className="order-row"><span>Delivery</span><b>By email, 8 to 12 hours</b></div>
            <div className="order-row total"><span>Total</span><b>{PRICE}</b></div>
          </div>

          <label className="check">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>I am 18 or older and I agree to the <a href="/terms" target="_blank" rel="noopener">Terms &amp; Agreements</a>, including that this service is provided for entertainment purposes only.</span>
          </label>

          <div className="cta" style={{ marginTop: 24 }}>
            <button className="btn" disabled={!emailValid || !terms} onClick={placeOrder}>Pay {PRICE} and get my portrait</button>
          </div>
          <p className="fine" style={{ marginTop: 14 }}>Secure checkout. One-time payment, no subscription.</p>
          {previewOn && (
            <div className="test-box">
              <span className="test-tag">Testing only</span>
              <button className="btn ghost" onClick={runPreview}>Preview now</button>
              <p className="fine">Draws the portrait and shows it here. No payment, no email.</p>
            </div>
          )}
        </div></main>
      </div></div>
    );
  }

  if (step === "processing") {
    return (
      <div className="app" key="proc"><div className="screen t-process"><Sky />
        <main className="main"><div className="inner center">
          {error ? (
            <>
              <h1 className="h1 m">That didn&rsquo;t go through.</h1>
              <p className="lead">{error}</p>
              <div className="stack" style={{ width: "100%" }}>
                <button className="btn" onClick={mode === "preview" ? runPreview : placeOrder}>Try again</button>
                <button className="btn ghost" onClick={() => setStep("details")}>{mode === "preview" ? "Back" : "Change my email"}</button>
              </div>
            </>
          ) : (
            <>
              <p className="eyebrow">Drawing your portrait</p>
              <div className="draw-stage"><PortraitDraw /></div>
              <h1 className="h1 m" key={msgI} style={{ fontSize: 28, lineHeight: "34px" }} role="status">{MSGS[msgI]}</h1>
              <p className="lead">{mode === "preview" ? "This takes up to a minute. Your portrait will appear here." : "Please keep this page open while we take you to secure checkout."}</p>
            </>
          )}
        </div></main>
      </div></div>
    );
  }

  if (step === "preview") {
    return (
      <div className="app" key="preview"><div className="screen t-pay"><Sky />
        <Header onBack={() => setStep("details")} title="Preview" />
        <main className="main tight"><div className="inner">
          <span className="test-tag" style={{ alignSelf: "flex-start" }}>Testing preview</span>
          <h1 className="h1 m" style={{ marginTop: 14 }}>Your portrait</h1>
          <img className="portrait" src={previewImg} alt="Generated graphite portrait" />
          <div className="stack" style={{ marginTop: 22 }}>
            <button className="btn" onClick={runPreview}>Draw another version</button>
            <a className="btn ghost" href={previewImg} download="portrait-preview.png">Download PNG</a>
            <button className="btn ghost" onClick={() => { resetAll(); setPreviewImg(""); setStep("sign"); }}>Start over</button>
          </div>
        </div></main>
      </div></div>
    );
  }

  // done: nothing is revealed on the site, the portrait is only delivered by email
  return (
    <div className="app" key="done"><div className="screen t-done"><Sky />
      <div className="header">
        <div className="brand"><div className="brand-mark"><img src="/design/logo.svg" alt="" width={18} height={18} /></div><div className="brand-name">AI Astrology Sketch</div></div>
      </div>
      <main className="main"><div className="inner center">
        <div className="done-art"><Art kind="done" /></div>
        <p className="eyebrow" style={{ justifyContent: "center" }}>Order complete</p>
        <h1 className="h1 m">Your portrait is on its way.</h1>
        <p className="lead">We&rsquo;ve sent it to <b>{email.trim()}</b>. Your portrait is being drawn and will arrive within 8 to 12 hours. If it hasn&rsquo;t arrived after 12 hours, check your spam folder.</p>
        <div className="stack" style={{ width: "100%", marginTop: 12 }}>
          <button className="btn" onClick={() => router.push("/")}>Back to home</button>
          <button className="btn ghost" onClick={() => { resetAll(); setStep("sign"); }}>Create another portrait</button>
        </div>
      </div></main>
    </div></div>
  );
}
