export function StepArt({ kind }: { kind: "split" | "parallel" | "cite" }) {
  return (
    <span className={`step-art step-art-${kind}`} aria-hidden="true">
      <svg viewBox="0 0 160 72">
        {kind === "split" ? (
          <>
            <rect width="160" height="72" rx="14" fill="var(--accent)" />
            <circle cx="36" cy="36" r="12" fill="var(--card)" />
            <path d="M50 36 H78 M78 36 L104 20 M78 36 L104 52" stroke="var(--card)" strokeWidth="3" fill="none" />
            <circle cx="116" cy="20" r="8" fill="var(--card)" />
            <circle cx="116" cy="52" r="8" fill="var(--card)" />
          </>
        ) : null}
        {kind === "parallel" ? (
          <>
            <rect width="160" height="72" rx="14" fill="var(--night)" />
            <rect x="18" y="18" width="52" height="36" rx="10" fill="var(--accent)" />
            <rect x="90" y="18" width="52" height="36" rx="10" fill="var(--card)" />
            <circle cx="44" cy="36" r="6" fill="var(--card)" />
            <circle cx="116" cy="36" r="6" fill="var(--accent)" />
          </>
        ) : null}
        {kind === "cite" ? (
          <>
            <rect width="160" height="72" rx="14" fill="var(--paper)" />
            <rect x="16" y="16" width="128" height="40" rx="10" fill="var(--card)" stroke="var(--accent)" strokeWidth="2" />
            <rect x="28" y="28" width="62" height="6" rx="3" fill="var(--accent)" />
            <rect x="28" y="40" width="44" height="6" rx="3" fill="var(--accent)" opacity="0.45" />
            <circle cx="122" cy="36" r="10" fill="var(--accent)" />
            <path d="M117 36 L121 40 L128 31" fill="none" stroke="var(--card)" strokeWidth="2" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
