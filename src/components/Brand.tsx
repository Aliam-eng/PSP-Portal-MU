/**
 * The brand mark — a rounded indigo tile with an upward "deposit" arrow.
 * Logo-mark only (no wordmark), sized by a single `size` prop so it stays
 * consistent everywhere it appears.
 */
export function Brand({
  size = 32,
  className,
  title = "Deposits",
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  const id = "brand-grad";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${id})`} />
      {/* Subtle top highlight for a tactile, premium tile. */}
      <rect width="32" height="32" rx="9" fill="white" fillOpacity="0.08" style={{ mixBlendMode: "overlay" }} />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" stroke="white" strokeOpacity="0.16" />
      {/* Upward arrow into a slot — funds being deposited. */}
      <path
        d="M16 22.5V11.5M16 11.5L11.5 16M16 11.5L20.5 16"
        stroke="white"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10.5 9.5h11" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  );
}
