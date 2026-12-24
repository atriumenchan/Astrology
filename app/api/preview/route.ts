import { generatePortrait, InputError } from "@/lib/portrait";

export const maxDuration = 120;

/**
 * TESTING ONLY. Shows the generated portrait in the browser so it can be reviewed before payments exist.
 * Off unless PREVIEW_ENABLED=true. Never turn this on for a public site: anyone could generate portraits at our cost.
 */
const enabled = () => process.env.PREVIEW_ENABLED === "true";

export async function GET() {
  return Response.json({ enabled: enabled() });
}

export async function POST(req: Request) {
  if (!enabled()) return Response.json({ error: "Not found." }, { status: 404 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  try {
    const png = await generatePortrait(body);
    return Response.json({ image: `data:image/png;base64,${png.toString("base64")}` });
  } catch (e) {
    if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
    console.error("preview failed:", (e as Error).message);
    return Response.json({ error: "The pencil snapped. Please try again." }, { status: 502 });
  }
}
