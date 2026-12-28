export function EyeMark({
  tone = "cream",
  size = 36,
}: {
  tone?: "cream" | "blue";
  size?: number;
}) {
  const ink = tone === "blue" ? "var(--card)" : "var(--accent)";
  const cut = tone === "blue" ? "var(--accent)" : "var(--card)";
  return (
    <svg
      className="eye-mark"
      viewBox="0 0 56 36"
      width={size}
      height={Math.round(size * 0.64)}
      aria-hidden="true"
    >
      <path
        d="M4.5 18 C 13.5 5.2, 42.5 5.2, 51.5 18 C 42.5 30.8, 13.5 30.8, 4.5 18 Z"
        fill="none"
        stroke={ink}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.2 C 22 3.4, 36 3.6, 45.5 10.2"
        fill="none"
        stroke={ink}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="28" cy="18" r="8.2" fill="none" stroke={ink} strokeWidth="3" />
      <circle cx="28" cy="18" r="4.4" fill={ink} />
      <circle cx="30.2" cy="15.8" r="1.6" fill={cut} />
    </svg>
  );
}

export function BrandMark({ tone = "cream" }: { tone?: "cream" | "blue" }) {
  return (
    <span className="brand-mark">
      <EyeMark tone={tone} size={38} />
      <span>winkpedia</span>
    </span>
  );
}
