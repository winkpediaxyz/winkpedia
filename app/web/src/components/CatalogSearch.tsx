"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CatalogSearch({
  initial = "",
  action = "/explore",
  tone = "cream",
  inputId = "catalog-q",
}: {
  initial?: string;
  action?: string;
  tone?: "cream" | "blue";
  inputId?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial);

  return (
    <form
      className={`catalog-search ${tone === "blue" ? "on-blue" : ""}`}
      action={action}
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        const next = q.trim();
        router.push(next ? `${action}?q=${encodeURIComponent(next)}` : action);
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        search a name, or paste a contract
      </label>
      <div className="row">
        <input
          id={inputId}
          className="input"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="hookit, hkt, or 0x"
          aria-label="Search the ink catalog"
        />
        <button type="submit" className={tone === "blue" ? "button button-white" : "button"}>
          search
        </button>
      </div>
    </form>
  );
}
