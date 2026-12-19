export function HirelyMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M6 4.5v15M18 4.5v15M6 12h12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.5 7.5 18 4.5" stroke="#6EE7B7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
