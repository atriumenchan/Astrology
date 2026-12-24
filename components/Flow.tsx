"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PRICE } from "@/lib/config";
import { sunSign, ageFromDob } from "@/lib/engine/zodiac.js";
import { QUESTIONS } from "@/lib/engine/quiz.js";

type Step = "dob" | "prefs" | "email" | "quiz" | "details" | "processing" | "preview" | "done" | "under18";
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

const TOTAL_STEPS = 8; // date of birth, preferences, email, 4 quiz questions, then checkout

const SEEKING = [["woman", "Woman"], ["man", "Man"], ["either", "Either"]] as const;
const AGES = ["18-24", "25-34", "35-44", "45-54", "55+"];
const HERITAGE = [
  ["any", "No preference"], ["european", "European"], ["south-asian", "South Asian"], ["east-asian", "East Asian"],
  ["black", "Black"], ["latino", "Latino"], ["middle-eastern", "Middle Eastern"],
] as const;
const SKIN = [["fair", "#f6e0d0"], ["light", "#ecc9a8"], ["medium", "#d4a577"], ["tan", "#b98255"], ["brown", "#8a5a3b"], ["deep", "#4f3222"]] as const;
const FACIAL = [["", "No preference"], ["clean", "Clean-shaven"], ["beard", "Beard"]] as const;
const PRIORITIES = [["loyalty", "Loyalty"], ["adventure", "Adventure"], ["ambition", "Ambition"], ["humour", "Humour"], ["calm", "Calm"]] as const;

const ICONS: Record<string, string> = {
  mountain: "m8 3 4 8 5-5 5 15H2L8 3z", home: "M3 10.5 12 3l9 7.5V21H3z M9 21v-7h6v7",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8",
  briefcase: "M3 7h18v13H3z M8 7V4h8v3 M3 13h18", sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", chat: "M21 12a8 8 0 0 1-11.7 7L4 20l1.1-4.6A8 8 0 1 1 21 12z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z", wave: "M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0",
  flag: "M5 21V4 M5 4h12l-2 4 2 4H5", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 2v2 M12 20v2 M2 12h2 M20 12h2", candle: "M12 3c1.5 2 2 3 0 5-2-2-1.5-3 0-5z M9 10h6v11H9z",
  building: "M4 21V8l8-5 8 5v13z M9 21v-6h6v6", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 21h15",
};
const Q_ICONS = [["mountain", "home", "users", "briefcase"], ["sparkle", "shield", "chat", "heart"], ["wave", "flag", "chat", "clock"], ["sun", "candle", "building", "book"]];

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const Q_HERO = ["mountain", "heart", "chat", "candle"];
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
  const [step, setStep] = useState<Step>("dob");
  const [m, setM] = useState(""); const [d, setD] = useState(""); const [y, setY] = useState("");
  const [seeking, setSeeking] = useState("woman");
  const [ageBand, setAgeBand] = useState("25-34");
  const [heritage, setHeritage] = useState("any");
  const [skinTone, setSkinTone] = useState("");
  const [facial, setFacial] = useState("");
  const [priorities, setPriorities] = useState<string[]>([]);
  const [quiz, setQuiz] = useState<number[]>([]);
  const [email, setEmail] = useState("");
  const [qi, setQi] = useState(0);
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
    setFacial(""); setPriorities([]); setQuiz([]); setQi(0); setError(""); setEmail(""); setTerms(false); setEmailTouched(false);
  }

  function continueFromDob() {
    if (ageFromDob(iso) < 18) { resetAll(); setStep("under18"); return; }
    setStep("prefs");
  }

  function togglePriority(k: string) {
    setPriorities((p) => (p.includes(k) ? p.filter((x) => x !== k) : p.length < 2 ? [...p, k] : p));
  }

  function pickAnswer(i: number) {
    const next = [...quiz.slice(0, qi), i];
    setQuiz(next);
    if (qi < QUESTIONS.length - 1) setTimeout(() => setQi(qi + 1), 220);
    else setTimeout(() => setStep("details"), 220);
  }

  const emailValid = EMAIL_RE.test(email.trim()) && email.trim().length <= 254;

  function saveLeadAndStartQuiz() {
    fetch("/api/lead", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }), keepalive: true,
    }).catch(() => {});
    setQi(0); setQuiz([]); setStep("quiz");
  }

  async function placeOrder() {
    setMode("order"); setStep("processing"); setError("");
    try {
      const payload = { dob: iso, seeking, ageBand, heritage, skinTone, facial: seeking === "woman" ? "" : facial, priorities, quiz, email: email.trim(), terms };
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
        body: JSON.stringify({ dob: iso, seeking, ageBand, heritage, skinTone, facial: seeking === "woman" ? "" : facial, priorities, quiz }),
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
          <button className="btn ghost" onClick={() => router.push("/")}>Back to home</button>
        </div></main>
      </div></div>
    );
  }

  if (step === "dob") {
    const ready = !!sign;
    return (
      <div className="app" key="dob"><div className="screen t-dob"><Sky />
        <Header onBack={() => router.push("/")} title="Your starting point" />
        <main className="main tight"><div className="inner">
          <Art kind="dob" />
          <Progress step={1} />
          <p className="eyebrow" style={{ marginTop: 24 }}>Step 1 of {TOTAL_STEPS}</p>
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

  if (step === "prefs") {
    return (
      <div className="app" key="prefs"><div className="screen t-prefs"><Sky />
        <Header onBack={() => setStep("dob")} title="Your preferences" />
        <main className="main tight"><div className="inner">
          <div className="prog-row"><span className="step-count">Step 2 of {TOTAL_STEPS}</span><span className="step-count">Optional details</span></div>
          <Progress step={2} />
          <Art kind="prefs" />
          <h1 className="h1 m" style={{ marginTop: 8 }}>Tell us what<br />you&rsquo;re open to.</h1>

          <section className="section first">
            <div className="sec-head"><h2 className="h2">I&rsquo;m looking for</h2><span>Required</span></div>
            <div className="row c" role="group" aria-label="Looking for">
              {SEEKING.map(([k, label]) => <button key={k} className="opt" aria-pressed={seeking === k} onClick={() => setSeeking(k)}>{label}</button>)}
            </div>
          </section>

          <section className="section first" style={{ marginTop: 16 }}>
            <div className="sec-head"><h2 className="h2">Their age</h2></div>
            <div className="grid2 c" role="group" aria-label="Their age">
              {AGES.map((a) => <button key={a} className="opt" aria-pressed={ageBand === a} onClick={() => setAgeBand(a)}>{a.replace("-", "–")}</button>)}
            </div>
          </section>

          <section className="section">
            <div className="sec-head"><h2 className="h2">Heritage</h2><button className="link small" onClick={() => setHeritage("any")}>Skip</button></div>
            <div className="grid2" role="group" aria-label="Heritage">
              {HERITAGE.map(([k, label]) => <button key={k} className="opt" aria-pressed={heritage === k} onClick={() => setHeritage(k)}>{label}</button>)}
            </div>
          </section>

          <section className="section">
            <div className="sec-head"><h2 className="h2">Skin tone</h2><button className="link small" onClick={() => setSkinTone("")}>Skip</button></div>
            <div className="swatches" role="group" aria-label="Skin tone">
              {SKIN.map(([k, c]) => <button key={k} className="sw" style={{ background: c }} aria-label={k} aria-pressed={skinTone === k} onClick={() => setSkinTone(skinTone === k ? "" : k)} />)}
            </div>
          </section>

          {seeking !== "woman" && (
            <section className="section">
              <div className="sec-head"><h2 className="h2">Facial hair</h2></div>
              <div className="row c" role="group" aria-label="Facial hair">
                {FACIAL.map(([k, label]) => <button key={label} className="opt" aria-pressed={facial === k} onClick={() => setFacial(k)}>{label}</button>)}
              </div>
            </section>
          )}

          <section className="section">
            <div className="sec-head"><h2 className="h2">What matters most</h2><span>Pick up to 2</span></div>
            <div className="row" role="group" aria-label="What matters most">
              {PRIORITIES.map(([k, label]) => <button key={k} className="opt" aria-pressed={priorities.includes(k)} onClick={() => togglePriority(k)}>{label}</button>)}
            </div>
          </section>

          <div className="cta"><button className="btn" onClick={() => setStep("email")}>Continue</button></div>
        </div></main>
      </div></div>
    );
  }

  if (step === "email") {
    const showEmailError = emailTouched && !emailValid;
    return (
      <div className="app" key="email"><div className="screen t-email"><Sky />
        <Header onBack={() => setStep("prefs")} title="Your email" />
        <main className="main tight"><div className="inner">
          <div className="prog-row"><span className="step-count">Step 3 of {TOTAL_STEPS}</span><span className="step-count">Required</span></div>
          <Progress step={3} />
          <Art kind="pay" />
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

  if (step === "quiz") {
    const q = QUESTIONS[qi];
    const n = 4 + qi; // overall step number
    const goBack = () => (qi === 0 ? setStep("email") : setQi(qi - 1));
    return (
      <div className="app" key={"q" + qi}><div className={`screen t-q${qi}`}><Sky />
        <div className="header" style={{ justifyContent: "space-between" }}>
          <button className="back" onClick={goBack} aria-label="Back"><img src="/design/back.svg" alt="" width={20} height={20} /></button>
          <span className="step-count">Step {n} of {TOTAL_STEPS}</span>
        </div>
        <div style={{ padding: "0 24px" }}><div className="inner" style={{ flex: "none" }}><Progress step={n} /></div></div>
        <main className="main"><div className="inner">
          <div className="q-art" aria-hidden="true"><Icon name={Q_HERO[qi]} size={34} /></div>
          {qi === 0 ? (
            <>
              <p className="eyebrow">Your soulmate</p>
              <h1 className="q-title">Finding your soulmate</h1>
              <h2 className="q-sub">{q.q}</h2>
            </>
          ) : (
            <>
              <p className="eyebrow">A little more about you</p>
              <h1 className="q-title">{q.q}</h1>
            </>
          )}
          <div className="q-opts" role="group" aria-label={q.q}>
            {q.options.map((o: { text: string }, i: number) => (
              <button key={o.text} className="q-opt" aria-pressed={quiz[qi] === i} onClick={() => pickAnswer(i)}>
                <span className="ic"><Icon name={Q_ICONS[qi][i]} /></span>{o.text}
              </button>
            ))}
          </div>
          <p className="fine" style={{ marginTop: 24 }}>Choose what feels most like you. We&rsquo;ll move you along gently.</p>
        </div></main>
      </div></div>
    );
  }

  if (step === "details") {
    const showEmailError = emailTouched && !emailValid;
    return (
      <div className="app" key="pay"><div className="screen t-pay"><Sky />
        <Header onBack={() => { setQi(QUESTIONS.length - 1); setStep("quiz"); }} title="Checkout" />
        <main className="main tight"><div className="inner">
          <div className="prog-row"><span className="step-count">Step 8 of {TOTAL_STEPS}</span><span className="step-count">Final step</span></div>
          <Progress step={8} />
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
            <div className="order-row"><span>Preferences and quiz</span><b>Complete</b></div>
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
            <button className="btn ghost" onClick={() => { resetAll(); setPreviewImg(""); setStep("dob"); }}>Start over</button>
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
          <button className="btn ghost" onClick={() => { resetAll(); setStep("dob"); }}>Create another portrait</button>
        </div>
      </div></main>
    </div></div>
  );
}
