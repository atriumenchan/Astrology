import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { emailOk, smtpConfigured, sendPortrait } from "@/lib/mail";
import { generatePortrait, InputError } from "@/lib/portrait";

export const maxDuration = 120;

/**
 * Creates the portrait and delivers it by email. The image is never returned to the browser.
 * Until Stripe is connected, orders are only accepted when PAYMENT_MODE=test (local development).
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }

  if (process.env.PAYMENT_MODE !== "test") {
    return Response.json({ error: "Checkout is not open yet. Please check back soon." }, { status: 503 });
  }
  if (!emailOk(body.email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (body.terms !== true) return Response.json({ error: "Please accept the terms to continue." }, { status: 400 });

  try {
    const png = await generatePortrait(body);
    if (smtpConfigured()) {
      await sendPortrait(body.email, png);
    } else {
      // Local development without SMTP: save what would have been emailed.
      const dir = join(process.cwd(), ".outbox");
      await mkdir(dir, { recursive: true });
      const base = `${Date.now()}-${body.email.replace(/[^a-z0-9]/gi, "_")}`;
      await writeFile(join(dir, `${base}.png`), png);
      await writeFile(join(dir, `${base}.txt`), `To: ${body.email}\nSubject: Your soulmate portrait is ready\n`);
    }
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
    console.error("order failed:", (e as Error).message);
    return Response.json({ error: "We couldn't finish your portrait. Please try again." }, { status: 502 });
  }
}
