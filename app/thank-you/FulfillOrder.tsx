"use client";

import { useEffect, useState } from "react";

export function FulfillOrder({ sessionId }: { sessionId: string }) {
  const [status, setStatus] = useState<"working" | "sent" | "paid" | "error">("working");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) { setStatus("error"); return; }
        setStatus(data.delivered ? "sent" : "paid");
      })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
  }, [sessionId]);

  if (status === "working") return <p className="lead">Payment received. We&rsquo;re preparing your portrait now.</p>;
  if (status === "sent") return <p className="lead">Your portrait is being drawn and will arrive by email within 8 to 12 hours. If it hasn&rsquo;t arrived after 12 hours, check your spam folder.</p>;
  if (status === "paid") return <p className="lead">Payment received. Your portrait will be emailed within 8 to 12 hours. If it hasn&rsquo;t arrived after 12 hours, check your spam folder.</p>;
  return <p className="lead">Payment received. If your portrait hasn&rsquo;t arrived after 12 hours, check your spam folder or contact us.</p>;
}
