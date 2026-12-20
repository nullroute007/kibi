export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#0A192F" />
      <rect x="1" y="1" width="62" height="62" rx="17" fill="none" stroke="#ffffff" strokeOpacity="0.22" />
      <path d="M22 16V48M22 33L40 16M27 29L42 48" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 38H56" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
