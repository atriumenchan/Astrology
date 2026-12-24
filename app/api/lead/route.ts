import { emailOk } from "@/lib/mail";

/**
 * Saves the email captured at the start of the quiz so we can follow up if the visitor leaves.
 * Insert-only: the public Supabase key can add a lead but cannot read, change or delete any.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ ok: true }); }
  if (!emailOk(body.email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) { console.warn("lead not saved: Supabase is not configured"); return Response.json({ ok: true }); }

  try {
    const res = await fetch(`${url}/rest/v1/sketch_leads`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email: body.email.trim().toLowerCase(), stage: "email", source: "quiz-start" }),
    });
    // 409 = this email was already saved; that is fine and we do not tell the visitor.
    if (!res.ok && res.status !== 409) console.error("lead insert failed:", res.status);
  } catch (e) {
    console.error("lead insert error:", (e as Error).message);
  }
  return Response.json({ ok: true });
}
