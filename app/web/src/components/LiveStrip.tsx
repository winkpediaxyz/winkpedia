"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";

type LiveRead = {
  chainId?: string;
  blockNumber?: string;
  verified?: boolean;
  ok?: boolean;
};

export function LiveStrip({
  initial,
  coins,
  releases,
}: {
  initial: LiveRead;
  coins: string[];
  releases: string[];
}) {
  const [status, setStatus] = useState(initial);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const response = await fetch(`${API}/api/chain/status`, {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        });
        const next = (await response.json()) as LiveRead;
        if (!stop) setStatus(next);
      } catch {
        if (!stop) setStatus({ ok: false });
      }
    };
    const id = window.setInterval(tick, 8000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, []);

  const items = [
    status.ok && status.verified ? "ink live" : "ink unread",
    status.ok && status.blockNumber ? `block ${status.blockNumber}` : "block unread",
    ...coins.map((coin) => `hookit coin · ${coin}`),
    ...releases.map((release) => `release · ${release}`),
  ];
  const loop = [...items, ...items];

  return (
    <div className="live-strip" aria-label="live ink reads">
      <p className="live-strip-label">live</p>
      <div className="live-strip-track">
        <div className="live-strip-run">
          {loop.map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
