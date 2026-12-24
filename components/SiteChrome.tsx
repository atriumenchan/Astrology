import Link from "next/link";
import { SITE } from "@/lib/config";

export function Nav({ onLanding = false }: { onLanding?: boolean }) {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link href="/" className="brand" aria-label={SITE}>
          <span className="brand-mark"><img src="/design/logo.svg" alt="" width={18} height={18} /></span>
          <span className="brand-name">{SITE}</span>
        </Link>
        {onLanding && (
          <nav className="nav-links" aria-label="Sections">
            <a href="#how">How it works</a><a href="#portraits">Portraits</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
          </nav>
        )}
        <Link href="/start" className="btn auto sm">Get started</Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot-in">
        <div>
          <div className="brand"><span className="brand-mark"><img src="/design/logo.svg" alt="" width={18} height={18} /></span><span className="brand-name">{SITE}</span></div>
          <p className="foot-note">Graphite portraits of your soulmate, drawn with astrology and delivered by email.</p>
        </div>
        <nav className="foot-links" aria-label="Legal">
          <Link href="/terms">Terms &amp; Agreements</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
      <div className="wrap foot-copy">&copy; 2026 {SITE}</div>
    </footer>
  );
}
