import Link from "next/link";
import { cn } from "@/lib/utils";

// EcoCollect mark: two circular cycle arrows (emerald + lime) around a
// gradient leaf. The exact same logo + name lockup is used in the header,
// footer and auth screens.
export function LogoMark({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="EcoCollect logo">
      <defs>
        <linearGradient id="eco-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#84cc16" />
        </linearGradient>
      </defs>
      {/* top cycle arrow (emerald) */}
      <path
        d="M14 26a19 19 0 0 1 32-9"
        fill="none" stroke="#059669" strokeWidth="5" strokeLinecap="round"
      />
      <path d="M47 8l1.5 11-11-2.5z" fill="#059669" />
      {/* bottom cycle arrow (lime) */}
      <path
        d="M50 38a19 19 0 0 1-32 9"
        fill="none" stroke="#84cc16" strokeWidth="5" strokeLinecap="round"
      />
      <path d="M17 56l-1.5-11 11 2.5z" fill="#84cc16" />
      {/* gradient leaf */}
      <path
        d="M32 44c-7 0-11-5-11-12 0-6 4-10 11-12 5-1.4 9-1 11-1 0 2 .4 6-1 11-2 7-6 14-10 14z"
        fill="url(#eco-leaf)"
      />
      <path
        d="M24 40c3-6 8-11 14-14"
        fill="none" stroke="#ecfdf5" strokeWidth="2.4" strokeLinecap="round"
      />
    </svg>
  );
}

export default function Logo({ className, textClassName, href = "/" }) {
  const lockup = (
    <>
      <LogoMark className="h-10 w-10 shrink-0" />
      <span className={cn("font-display text-2xl font-extrabold tracking-tight", textClassName)}>
        Eco<span className="text-gradient">Collect</span>
      </span>
    </>
  );
  if (!href) return <span className={cn("flex items-center gap-2.5", className)}>{lockup}</span>;
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)} aria-label="EcoCollect home">
      {lockup}
    </Link>
  );
}
