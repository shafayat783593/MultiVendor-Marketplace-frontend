/** The hexagon badge used in several places. Its content is centred on top of it. */
export function Hexagon({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className={`hex ${className}`}>
      <svg viewBox="0 0 100 112" aria-hidden="true">
        <path d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z" />
      </svg>
      <span className="hexContent">{children}</span>
    </span>
  );
}

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** cloud (cushion), knit dots (upper), leaf (eco) */
export const FEATURE_ICONS = [
  <svg key="cloud" viewBox="0 0 24 24" {...line}>
    <path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18Z" />
  </svg>,
  <svg key="knit" viewBox="0 0 24 24" fill="currentColor">
    {[
      [6, 6],
      [12, 6],
      [18, 6],
      [9, 9],
      [15, 9],
      [6, 12],
      [12, 12],
      [18, 12],
      [9, 15],
      [15, 15],
      [6, 18],
      [12, 18],
      [18, 18],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />
    ))}
  </svg>,
  <svg key="leaf" viewBox="0 0 24 24" {...line}>
    <path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15ZM5 19c3-5 6-8 10-10" />
  </svg>,
];

export function Chevron({ left }: { left?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" {...line} strokeWidth={3.4}>
      <path d={left ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  );
}

export function ShippingCube() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9Z" fill="var(--esp)" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" fill="none" stroke="var(--gold)" strokeWidth="1.3" />
    </svg>
  );
}

export function Truck() {
  return (
    <svg viewBox="0 0 24 24" {...line}>
      <path d="M2 6h12v10H2zM14 9h4l4 4v3h-8" />
      <circle cx="7" cy="17.5" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </svg>
  );
}
