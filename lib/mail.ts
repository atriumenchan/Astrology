import nodemailer from "nodemailer";

export const emailOk = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v);

export const smtpConfigured = () =>
  !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/** Sends the portrait that this server just generated. Never sends arbitrary client content. */
export async function sendPortrait(to: string, png: Buffer) {
  const port = Number(process.env.SMTP_PORT || 465);
  const tx = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const from = process.env.MAIL_FROM || process.env.SMTP_USER!;
  await tx.sendMail({
    from, to,
    subject: "Your soulmate portrait is ready",
    text: "Your soulmate portrait is attached.",
    html: `<div style="font-family:Georgia,serif;max-width:480px;margin:auto;color:#111">
      <h2 style="font-weight:500">Your soulmate portrait is ready.</h2>
      <img src="cid:portrait" alt="Graphite pencil portrait" style="width:100%;border:1px solid #111;padding:8px;box-sizing:border-box"/>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#66655f">The portrait is also attached to this email.</p></div>`,
    attachments: [{ filename: "my-soulmate-portrait.png", content: png, cid: "portrait", contentType: "image/png" }],
  });
}
