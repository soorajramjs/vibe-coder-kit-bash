// The Sembl mark: three parts in place, a thread stitched along their seams, and the last piece being pulled in.
export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="logo">
      <g fill="currentColor">
        <rect x="4" y="4" width="17" height="17" rx="3" />
        <rect x="26" y="4" width="17" height="17" rx="3" />
        <rect x="4" y="26" width="17" height="17" rx="3" />
      </g>
      <path d="M4 23.5H23.5V4" fill="none" stroke="var(--blue)" strokeWidth="2" strokeDasharray="2.6 2.2" strokeLinecap="round" />
      <path d="M23.5 23.5L29.5 29.5" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" />
      <rect x="29" y="29" width="15" height="15" rx="3" fill="var(--blue)" transform="rotate(-10 36.5 36.5)" />
    </svg>
  );
}
