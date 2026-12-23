import Link from "next/link";

export function Mark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#9a5a28" />
      <path d="M11 24c-2.5 0-4-1.7-4-3.8 0-2 1.6-3.6 3.6-3.7.6-2.6 2.9-4.5 5.6-4.5 2 0 3.8 1 4.8 2.6.6-.3 1.3-.4 2-.4 2.6 0 4.7 2 4.9 4.5 2 .3 3.4 1.9 3.4 3.8 0 2.1-1.7 3.8-3.8 3.8H11z" fill="#fff4e6" />
      <text x="20" y="25.3" textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize="10.5" fill="#9a5a28">$1</text>
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="logo">
      <Mark />
      <span>The Dollar Fart Club<small>EST. 2026 · MEMBERS: EVERYONE YOU KNOW</small></span>
    </Link>
  );
}
