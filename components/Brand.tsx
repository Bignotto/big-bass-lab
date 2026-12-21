import Link from "next/link";

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 26 26">
        {[7, 11, 15, 19].map((y) => (
          <line key={y} x1="3" y1={y} x2="23" y2={y} stroke="var(--p-seafoam)" strokeWidth="2" />
        ))}
        <circle cx="16" cy="11" r="4" fill="var(--p-teal)" stroke="var(--p-sand)" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

export function BrandLink({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href} aria-label="BigBassLab — início">
      <BrandMark />
      <span>Big<span className="brand-accent">Bass</span>Lab</span>
    </Link>
  );
}
