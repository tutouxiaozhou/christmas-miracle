// Small vector ornaments keep the hairlines sharp on high-DPI screens.
export function Crystal() {
  return (
    <svg
      className="crystal"
      viewBox="-24 -24 48 48"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={"rotate(" + 60 * i + ")"}>
          <path d="M0 0V-21 M-4-16L0-12L4-16 M-3-9L0-6L3-9 M0-21l-1.7 3L0-16l1.7-2Z" />
          <path d="M0-12L5.3-9.2L10.39-6" opacity=".55" />
          <circle cx="8" cy="-13.85" r="1" fill="currentColor" stroke="none" />
        </g>
      ))}
      <path
        fill="currentColor"
        stroke="none"
        d="M0-9Q0 0 9 0Q0 0 0 9Q0 0-9 0Q0 0 0-9"
      />
    </svg>
  );
}
export function Flourish() {
  return (
    <svg
      className="flourish"
      viewBox="0 0 80 22"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 11Q42 10.6 65 11Q35 12 0 11M74 3Q74 11 80 11Q74 11 74 19Q74 11 68 11Q74 11 74 3" />
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={
            "translate(" + (33 + 10 * i) + " 11) scale(" + (1 - i * 0.15) + ")"
          }
        >
          <path d="M0 0Q-8-2-9-9Q-3-8 0 0M-4 0Q-12 1-15 6Q-8 6-4 0" />
        </g>
      ))}
      <circle cx="62" cy="11" r="1.4" />
    </svg>
  );
}
export function Frequencies({ quiet }: { quiet: boolean }) {
  return (
    <span className={"meter " + (quiet ? "quiet" : "")} aria-hidden="true">
      {[6, 13, 19, 10, 15, 7].map((h, i) => (
        <b key={i} style={{ height: h, animationDelay: -i * 0.37 + "s" }} />
      ))}
    </span>
  );
}

export function ThemeScene({
  palette,
  index,
}: {
  palette: string[];
  index: number;
}) {
  const id = "sky-" + index;
  const random = (i: number) =>
    Math.abs(10007 * Math.sin(13 * i + index * 2)) % 1;
  return (
    <svg viewBox="0 0 124 100" aria-hidden="true" className="miniature">
      <defs>
        <radialGradient id={id} cy="76%" r="75%">
          <stop stopColor={palette[1]} stopOpacity=".46" />
          <stop offset=".49" stopColor={palette[2]} stopOpacity=".22" />
          <stop offset="1" stopColor="#0a1020" stopOpacity=".1" />
        </radialGradient>
      </defs>
      <rect width="124" height="100" fill={"url(#" + id + ")"} />
      {Array.from({ length: 52 }, (_, i) => (
        <circle
          key={i}
          cx={random(i) * 124}
          cy={random(i + 80) * 85}
          r={random(i + 12) * 0.95}
          fill={palette[1]}
        />
      ))}
      <path
        d="M0 68L18 56L57 78L99 58L124 72V100H0Z"
        fill="#070d19"
        opacity=".55"
      />
      <path
        d="M62 15L47 42L54 41L38 60L47 59L31 80Q62 90 93 80L77 59L86 60L70 41L77 42Z"
        fill="#0a1723"
      />
      {Array.from({ length: 176 }, (_, i) => {
        const h = Math.sqrt(random(i + 8));
        return (
          <circle
            key={i}
            cx={62 + (random(i + 110) - 0.5) * 58 * h}
            cy={21 + h * 60}
            r={i % 11 === 0 ? 2 : random(i + 3) * 1.2}
            fill={palette[(i % 4) + 1]}
            opacity={0.34 + random(i + 70) * 0.66}
          />
        );
      })}
      <path
        d="M62 8L64 14L70 14L65 18L67 24L62 20L57 24L59 18L54 14L60 14Z"
        style={{ filter: "drop-shadow(0 0 5px " + palette[1] + ")" }}
        fill={palette[1]}
      />
      <path
        d="M50 38Q62 43 73 33M43 55Q59 62 79 49M36 73Q59 82 86 66"
        stroke={palette[1]}
        fill="none"
        opacity=".8"
      />
    </svg>
  );
}
