import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { emailOk, smtpConfigured, sendPortrait } from "@/lib/mail";
import { generatePortrait, InputError } from "@/lib/portrait";
import { buildProfile } from "@/lib/engine/profile.js";

export type OrderInput = {
  dob: string;
  seeking: string;
  ageBand: string;
  heritage: string;
  skinTone: string;
  facial: string;
  priorities: string[];
  quiz: number[];
  sign: string;
  mercury: string;
  relationship: string;
  name: string;
  email: string;
};

export function parseOrder(body: Record<string, unknown>): OrderInput {
  if (!emailOk(body.email)) throw new InputError("Please enter a valid email address.");
  if (body.terms !== true) throw new InputError("Please accept the terms to continue.");

  const order: OrderInput = {
    dob: String(body.dob ?? ""),
    seeking: String(body.seeking ?? ""),
    ageBand: String(body.ageBand ?? ""),
    heritage: String(body.heritage || "any"),
    skinTone: String(body.skinTone || ""),
    facial: String(body.facial || ""),
    priorities: Array.isArray(body.priorities) ? body.priorities.map(String) : [],
    quiz: Array.isArray(body.quiz) ? body.quiz.map(Number) : [],
    sign: String(body.sign || ""),
    mercury: String(body.mercury || ""),
    relationship: String(body.relationship || ""),
    name: String(body.name || "").trim().slice(0, 40),
    email: body.email.trim().toLowerCase(),
  };

  try {
    buildProfile({
      dob: order.dob, seeking: order.seeking, ageBand: order.ageBand, priorities: order.priorities,
      quiz: order.quiz, heritage: order.heritage, skinTone: order.skinTone || undefined,
      sign: order.sign, mercury: order.mercury, relationship: order.relationship,
      look: order.facial ? { facial: order.facial } : undefined,
    });
  } catch (e) {
    throw new InputError((e as Error).message);
  }
  return order;
}

export function packOrder(order: OrderInput) {
  const payload = JSON.stringify(order);
  if (payload.length > 500) throw new InputError("Order details are too long to check out.");
  return { payload, email: order.email };
}

export function unpackOrder(payload: string | undefined): OrderInput {
  if (!payload) throw new InputError("This checkout session is missing the order details.");
  return parseOrder({ ...JSON.parse(payload), terms: true });
}

/** Draws the portrait and emails it. Falls back to a local outbox when SMTP is not configured. */
export async function fulfillOrder(order: OrderInput) {
  const png = await generatePortrait(order);
  if (smtpConfigured()) {
    await sendPortrait(order.email, png);
    return { delivered: true };
  }
  if (process.env.VERCEL) {
    console.warn("portrait generated but SMTP is not configured");
    return { delivered: false };
  }
  const dir = join(process.cwd(), ".outbox");
  await mkdir(dir, { recursive: true });
  const base = `${Date.now()}-${order.email.replace(/[^a-z0-9]/gi, "_")}`;
  await writeFile(join(dir, `${base}.png`), png);
  await writeFile(join(dir, `${base}.txt`), `To: ${order.email}\nSubject: Your soulmate portrait is ready\n`);
  return { delivered: false };
}
