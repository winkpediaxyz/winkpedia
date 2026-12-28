"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ADDR = /^0x[a-fA-F0-9]{40}$/;

export function ScanForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [address, setAddress] = useState(initial);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      className="catalog-search"
      onSubmit={(e) => {
        e.preventDefault();
        const next = address.trim();
        if (!ADDR.test(next)) {
          setErr("paste a full ink contract address.");
          return;
        }
        setErr(null);
        router.push(`/scan/${next}`);
      }}
    >
      <label htmlFor="scan-address" className="status">
        ink contract
      </label>
      <div className="row">
        <input
          id="scan-address"
          className="input mono"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="0x8098eD381d8145682618Eb2de779dB0d06d4050a"
          aria-label="Ink contract to look up"
        />
        <button type="submit" className="button">
          look up
        </button>
      </div>
      {err ? <p className="error">{err}</p> : null}
    </form>
  );
}
