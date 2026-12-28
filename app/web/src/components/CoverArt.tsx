type CoverKind = "network" | "pipeline" | "agent" | "dapp" | "registry" | "docs" | "research" | "hookit" | "generic";

function kindFor(slug?: string, tag?: string): CoverKind {
  if (slug === "hookit-launchpad" || tag === "HOOKIT") return "hookit";
  if (slug === "ink-network" || tag === "INK") return "network";
  if (slug === "winkpedia-pipeline" || tag === "AGENTS") return "pipeline";
  if (slug === "agent") return "agent";
  if (slug === "dapp") return "dapp";
  if (slug === "registry") return "registry";
  if (slug === "docs") return "docs";
  if (slug === "research") return "research";
  return "generic";
}

export function CoverArt({
  slug,
  tag,
  title,
}: {
  slug?: string;
  tag?: string;
  title?: string;
  state?: string;
}) {
  const kind = kindFor(slug, tag);
  return (
    <span className={`cover cover-${kind}`}>
      <svg viewBox="0 0 500 200" aria-hidden="true">
        {kind === "network" ? <NetworkArt /> : null}
        {kind === "pipeline" ? <PipelineArt /> : null}
        {kind === "agent" ? <AgentArt /> : null}
        {kind === "dapp" ? <DappArt /> : null}
        {kind === "registry" ? <RegistryArt /> : null}
        {kind === "docs" ? <DocsArt /> : null}
        {kind === "research" ? <ResearchArt /> : null}
        {kind === "hookit" ? <HookitArt /> : null}
        {kind === "generic" ? <GenericArt /> : null}
      </svg>
      {title ? (
        <span className="cover-caption">
          <span>{(tag ?? "ink").toLowerCase()}</span>
          <span className="cover-title">{title}</span>
        </span>
      ) : null}
    </span>
  );
}

function Eye({ x, y, s = 1, ink = "var(--card)", cut = "var(--accent)" }: { x: number; y: number; s?: number; ink?: string; cut?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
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
    </g>
  );
}

function NetworkArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--accent)" />
      <path d="M0 148 C 80 128, 140 168, 220 146 C 300 124, 360 158, 500 132 L 500 200 L 0 200 Z" fill="var(--night)" opacity="0.28" />
      <path d="M0 168 C 90 150, 170 186, 260 164 C 350 142, 420 176, 500 158 L 500 200 L 0 200 Z" fill="var(--card)" opacity="0.12" />
      <Eye x={36} y={58} s={2.15} />
      <g fill="none" stroke="var(--card)" strokeWidth="2.2" strokeLinecap="round">
        <path d="M168 108 C 210 72, 268 64, 318 86" />
        <path d="M188 128 C 236 150, 292 146, 338 118" />
        <path d="M318 86 C 352 78, 392 92, 428 78" />
      </g>
      <circle cx="318" cy="86" r="11" fill="var(--card)" />
      <circle cx="338" cy="118" r="8" fill="var(--card)" />
      <circle cx="428" cy="78" r="7" fill="var(--card)" />
      <circle cx="392" cy="142" r="5" fill="var(--card)" opacity="0.8" />
      <path d="M338 118 L 392 142" stroke="var(--card)" strokeWidth="2.2" />
      <circle cx="456" cy="36" r="28" fill="var(--card)" opacity="0.08" />
      <circle cx="28" cy="28" r="18" fill="var(--card)" opacity="0.08" />
    </>
  );
}

function PipelineArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--night)" />
      <path d="M42 38 L 228 28 L 246 168 L 54 176 Z" fill="var(--card)" />
      <path d="M246 28 L 458 40 L 446 172 L 228 168 Z" fill="var(--paper)" />
      <path d="M246 28 L 246 168" stroke="var(--accent)" strokeWidth="2" />
      <path d="M72 68 H 196 M 70 88 H 188 M 74 108 H 176 M 76 128 H 164" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M274 72 H 418 M 276 92 H 404 M 278 112 H 392" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      <Eye x={318} y={118} s={1.35} ink="var(--accent)" cut="var(--paper)" />
      <path d="M86 148 C 110 138, 128 156, 152 146" fill="none" stroke="var(--stamp)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="468" cy="24" r="22" fill="var(--accent)" opacity="0.35" />
    </>
  );
}

function AgentArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--paper)" />
      <path d="M0 0 H 500 V 200 H 0 Z" fill="var(--accent)" />
      <path d="M48 46 C 92 18, 168 22, 198 58 C 168 92, 96 98, 48 70 Z" fill="var(--card)" opacity="0.12" />
      <Eye x={292} y={48} s={2.4} />
      <path
        d="M54 132 C 78 118, 96 146, 124 128 C 150 112, 168 142, 198 126"
        fill="none"
        stroke="var(--card)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M62 154 H 214" stroke="var(--card)" strokeWidth="2" opacity="0.45" />
      <circle cx="86" cy="78" r="7" fill="var(--card)" />
      <circle cx="118" cy="62" r="4" fill="var(--card)" opacity="0.7" />
      <path d="M86 78 C 140 40, 220 44, 292 78" fill="none" stroke="var(--card)" strokeWidth="2.4" />
    </>
  );
}

function DappArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--night)" />
      <path d="M0 154 C 110 132, 190 176, 290 148 C 380 124, 440 162, 500 140 L 500 200 L 0 200 Z" fill="var(--accent)" opacity="0.35" />
      <Eye x={46} y={52} s={2.05} />
      <path d="M168 78 C 214 42, 278 38, 328 70" fill="none" stroke="var(--card)" strokeWidth="2.4" />
      <path d="M176 118 C 230 146, 292 142, 346 108" fill="none" stroke="var(--card)" strokeWidth="2.4" />
      <circle cx="328" cy="70" r="10" fill="var(--card)" />
      <circle cx="346" cy="108" r="7" fill="var(--card)" />
      <circle cx="412" cy="58" r="22" fill="var(--card)" opacity="0.1" />
      <path d="M392 128 C 418 112, 444 136, 470 118" fill="none" stroke="var(--stamp)" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function RegistryArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--accent)" />
      <path d="M58 34 L 318 26 L 334 172 L 70 178 Z" fill="var(--card)" />
      <path d="M86 62 H 286 M 90 86 H 292 M 88 110 H 268 M 92 134 H 250" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <circle cx="392" cy="104" r="46" fill="var(--stamp)" />
      <circle cx="392" cy="104" r="34" fill="none" stroke="var(--card)" strokeWidth="2.4" />
      <Eye x={368} y={86} s={0.9} ink="var(--card)" cut="var(--stamp)" />
      <path d="M40 168 C 120 150, 200 186, 300 160" fill="none" stroke="var(--card)" strokeWidth="2" opacity="0.25" />
    </>
  );
}

function DocsArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--night)" />
      <path d="M70 30 L 246 22 L 258 174 L 78 180 Z" fill="var(--card)" />
      <path d="M258 22 L 438 34 L 426 176 L 246 174 Z" fill="var(--paper)" />
      <path d="M258 22 L 252 174" stroke="var(--accent)" strokeWidth="2" />
      <path d="M98 62 H 214 M 100 84 H 206 M 102 106 H 188" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <path d="M286 70 H 400 M 288 92 H 388 M 290 114 H 372" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <Eye x={330} y={124} s={1.2} ink="var(--accent)" cut="var(--paper)" />
      <circle cx="46" cy="40" r="16" fill="var(--accent)" opacity="0.4" />
    </>
  );
}

function ResearchArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--accent)" />
      <path d="M0 156 C 90 138, 170 176, 260 150 C 350 124, 420 164, 500 142 L 500 200 L 0 200 Z" fill="var(--night)" opacity="0.22" />
      <path d="M58 42 L 118 36 L 128 168 L 66 174 Z" fill="var(--card)" />
      <path d="M132 34 L 198 30 L 206 170 L 138 174 Z" fill="var(--paper)" />
      <path d="M214 40 L 286 34 L 294 168 L 220 174 Z" fill="var(--night)" />
      <path d="M302 32 L 372 28 L 380 170 L 308 174 Z" fill="var(--card)" />
      <path d="M388 44 L 448 40 L 454 166 L 394 172 Z" fill="var(--stamp)" />
      <Eye x={318} y={78} s={1.15} ink="var(--accent)" cut="var(--card)" />
      <path d="M78 78 H 108 M 80 96 H 106" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <path d="M154 72 H 186 M 156 90 H 182" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      <circle cx="42" cy="36" r="16" fill="var(--card)" opacity="0.12" />
    </>
  );
}

function HookitArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--night)" />
      <path d="M0 150 C 120 128, 210 172, 320 146 C 400 128, 450 158, 500 140 L 500 200 L 0 200 Z" fill="var(--accent)" opacity="0.4" />
      <path
        d="M168 46 C 168 28, 196 22, 214 38 C 236 18, 274 28, 270 56 C 292 62, 292 96, 266 104 L 266 148 C 266 164, 246 172, 232 160 L 214 142 L 196 160 C 182 172, 162 164, 162 148 L 162 104 C 136 96, 136 62, 158 56 C 154 40, 168 34, 168 46 Z"
        fill="none"
        stroke="var(--card)"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <Eye x={318} y={58} s={1.7} />
      <circle cx={214} cy={96} r={10} fill="var(--stamp)" />
    </>
  );
}

function GenericArt() {
  return (
    <>
      <rect width="500" height="200" fill="var(--accent)" />
      <Eye x={168} y={42} s={2.6} />
      <circle cx="430" cy="40" r="54" fill="var(--card)" opacity="0.08" />
      <circle cx="48" cy="168" r="40" fill="var(--card)" opacity="0.08" />
    </>
  );
}
