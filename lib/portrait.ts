import { readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { buildProfile } from "@/lib/engine/profile.js";
import { compilePrompt } from "@/lib/engine/prompt.js";
import { generateImage } from "@/lib/engine/image.js";

export class InputError extends Error {}

/** Builds the profile from the visitor's answers and draws the portrait. Returns the PNG bytes. */
export async function generatePortrait(body: Record<string, unknown>): Promise<Buffer> {
  let profile;
  try {
    profile = buildProfile({
      dob: body.dob, seeking: body.seeking, ageBand: body.ageBand, priorities: body.priorities ?? [],
      quiz: body.quiz ?? [], heritage: body.heritage || "any", skinTone: body.skinTone || undefined,
      sign: body.sign, mercury: body.mercury, relationship: body.relationship,
      look: body.facial ? { facial: body.facial } : undefined,
    });
  } catch (e) {
    throw new InputError((e as Error).message);
  }
  const { prompt, negative } = compilePrompt(profile);
  const out = join(tmpdir(), `sketch-${randomUUID()}.png`);
  try {
    const res = await generateImage({ prompt, negative }, out);
    if (!res.file) throw new Error("Image provider is not configured.");
    return await readFile(out);
  } finally {
    await rm(out, { force: true });
  }
}
