/**
 * Static poster for the hero: the hairline diagram language from
 * DESIGN_DIRECTION section 4 — rules, corner ticks, nodes and one accent path.
 * Decorative only, so it is hidden from assistive technology and carries no
 * information the headline does not already state.
 */
export function HeroPoster() {
  const nodes = [
    [120, 160],
    [280, 160],
    [440, 160],
    [120, 320],
    [280, 320],
    [440, 320],
  ];

  return (
    <svg viewBox="0 0 560 520" aria-hidden fill="none" className="h-auto w-full text-ink">
      {/* corner ticks */}
      <path
        d="M8 40V8h32M520 8h32v32M552 480v32h-32M40 512H8v-32"
        stroke="currentColor"
        strokeOpacity="0.35"
      />

      {/* rule grid */}
      <g stroke="currentColor" strokeOpacity="0.14">
        <path d="M120 56v408M280 56v408M440 56v408" />
        <path d="M56 160h448M56 320h448" />
      </g>

      {/* radial grammar */}
      <circle cx="280" cy="240" r="120" stroke="currentColor" strokeOpacity="0.1" />
      <circle cx="280" cy="240" r="72" stroke="currentColor" strokeOpacity="0.06" />

      {/* nodes */}
      {nodes.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" fill="currentColor" fillOpacity="0.55" />
      ))}

      {/* one accent path and its travelling pulse; the pulse is driven by the
          motion system (transform-only) and is static without JavaScript */}
      <path
        d="M120 160l160 160 160-160"
        className="text-signal"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle data-hero-pulse cx="280" cy="320" r="5" className="text-signal" fill="currentColor" />

      {/* label gap on the lower rule */}
      <g stroke="currentColor" strokeOpacity="0.14">
        <path d="M56 424h144M280 424h224" />
      </g>
      <circle cx="120" cy="320" r="8" stroke="currentColor" strokeOpacity="0.3" />
      <circle cx="440" cy="160" r="8" stroke="currentColor" strokeOpacity="0.3" />
    </svg>
  );
}
