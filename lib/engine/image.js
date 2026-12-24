// Pluggable image provider. Set IMAGE_PROVIDER=openai|fal and the matching key. With fal, FAL_MODEL picks the model (default flux/dev; openai/gpt-image-* models are OpenAI's, hosted on fal). Otherwise: dry run.
import { writeFile } from "node:fs/promises";

export async function generateImage({ prompt, negative }, outPath) {
  const provider = process.env.IMAGE_PROVIDER;
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: process.env.OPENAI_IMAGE_MODEL || "chatgpt-image-latest", prompt, size: "1024x1536", quality: process.env.OPENAI_QUALITY || "medium" }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error("openai: " + JSON.stringify(j).slice(0, 300));
    await writeFile(outPath, Buffer.from(j.data[0].b64_json, "base64"));
    return { provider, file: outPath };
  }
  if (provider === "fal" && process.env.FAL_KEY) {
    const model = process.env.FAL_MODEL || "fal-ai/flux/dev";
    const r = await fetch(`https://fal.run/${model}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Key ${process.env.FAL_KEY}` },
      body: JSON.stringify(model.startsWith("openai/")
        ? { prompt, image_size: { width: 1024, height: 1536 }, quality: process.env.OPENAI_QUALITY || "medium", num_images: 1 }
        : { prompt, image_size: "square_hd", num_images: 1 }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error("fal: " + JSON.stringify(j).slice(0, 300));
    const img = await fetch(j.images[0].url);
    await writeFile(outPath, Buffer.from(await img.arrayBuffer()));
    return { provider, file: outPath };
  }
  return { provider: "dry-run", file: null };
}

// Step 2: restyle the detailed portrait into a rough hand-drawn pencil sketch (fal Kontext).
export const ROUGH_PROMPT = "Redraw this as a rough quick pencil sketch made by hand: loose scribbly lines, messy hatching, uneven line weight, visible construction lines, smudges, unfinished edges, sketchbook paper. Keep the same face, hair and expression.";
export async function roughen(inPath, outPath) {
  if (process.env.IMAGE_PROVIDER !== "fal" || !process.env.FAL_KEY) return { file: null };
  const { readFile } = await import("node:fs/promises");
  const b64 = (await readFile(inPath)).toString("base64");
  const r = await fetch("https://fal.run/fal-ai/flux-pro/kontext", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Key ${process.env.FAL_KEY}` },
    body: JSON.stringify({ prompt: ROUGH_PROMPT, image_url: `data:image/png;base64,${b64}` }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error("kontext: " + JSON.stringify(j).slice(0, 300));
  const img = await fetch(j.images[0].url);
  await writeFile(outPath, Buffer.from(await img.arrayBuffer()));
  return { file: outPath };
}
