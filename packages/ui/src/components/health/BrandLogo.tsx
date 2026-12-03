export function BrandLogo({
  compact = false,
  dark = false,
}: {
  compact?: boolean;
  dark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <svg
        width="36"
        height="32"
        viewBox="0 0 48 44"
        fill="none"
        aria-hidden="true"
        className="shrink-0 hc-transition group-hover:scale-[1.03]"
      >
        <defs>
          <linearGradient id="brand-grad" x1="2" y1="2" x2="46" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F6B5A" />
            <stop offset="100%" stopColor="#073D33" />
          </linearGradient>
          <linearGradient id="brand-gold" x1="8" y1="6" x2="42" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFB86C" />
            <stop offset="100%" stopColor="#A67C37" />
          </linearGradient>
        </defs>
        <rect x="2" y="3" width="44" height="38" rx="11" fill="url(#brand-grad)" />
        <rect
          x="2.75"
          y="3.75"
          width="42.5"
          height="36.5"
          rx="10.25"
          stroke="url(#brand-gold)"
          strokeWidth="1.25"
          strokeOpacity="0.65"
        />
        <path
          d="M21 11H27V19H35V25H27V33H21V25H13V19H21V11Z"
          fill="#F7F5F0"
          fillOpacity="0.14"
        />
        <path
          d="M9 22.5H16L19 14.5L23.2 29.5L27.2 18.5L30.2 22.5H39"
          stroke="#F7F5F0"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="37" cy="11" r="2.25" fill="url(#brand-gold)" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-[19px] font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-[var(--ink)]'
            }`}
          >
            Health<span className={dark ? 'text-[#6EE7B7]' : 'text-[var(--brand)]'}>Card</span>
          </span>
          <span
            className={`text-[9px] font-semibold uppercase tracking-[0.16em] ${
              dark ? 'text-white/55' : 'text-[var(--text-muted)]'
            }`}
          >
            Patient Record
          </span>
        </span>
      )}
    </span>
  );
}
