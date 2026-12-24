// Deterministic prompt compiler: same profile in -> same prompt out.
export const STYLE_LOCK = "Create a loose line-based pencil portrait sketch, head and shoulders, front-facing, plain crew-neck t-shirt, on plain white paper, with only a few hatched strokes behind one shoulder and the rest of the background blank. This must look like a pencil sketch, not a painting: no soft blended tonal gradients, no airbrushed or smoky shading, no polished finish. Everything is built from visible individual pencil lines of a hard 2B pencil. Shading is made only from sparse parallel hatching lines you can count, with plenty of bare white paper showing through, including on the face. Slightly imperfect: wobbly contour lines, a few corrected ghost lines, an eye or ear drawn a little off, uneven proportions, areas left unfinished. Only the eyes, brows and hair are darker. Drawn from a photo reference by a student in about 30 minutes. Strictly monochrome grey graphite on plain white paper.";
export const RULES = "The subject is a fictional adult, not a real person. No colour, no gloss, no digital polish, no text, no signature. Strictly monochrome: only grey graphite tones on neutral white paper, with no colour anywhere, not in the hair, eyes, lips, skin or clothing.";
export const NEGATIVE = "photo, photorealistic, color, text, watermark, extra fingers, deformed face, child, nudity";
export function compilePrompt(p) {
  const l = p.look;
  const subject = [`a fictional adult ${p.seeking}, age around ${p.partnerAge}`, l.heritage, l.face, l.hair, l.facial, l.eyes, l.skin, `${l.build} build`, `${l.expression}`, `personality feeling: ${p.traits.join(", ")}`].filter(Boolean).join(", ");
  return { prompt: `${STYLE_LOCK}\n\nSubject: ${subject}.\n\n${RULES}`, negative: NEGATIVE };
}
