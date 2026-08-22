import type { SVGProps } from "react";

interface StaffGridLogoProps extends SVGProps<SVGSVGElement> {
  showWordmark?: boolean;
}

export function StaffGridLogo({ showWordmark = false, className, ...props }: StaffGridLogoProps) {
  return (
    <span className={className} aria-label={showWordmark ? "StaffGrid" : undefined} role={showWordmark ? "img" : undefined}>
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
        <rect width="48" height="48" rx="14" fill="#202231" />
        <path d="M18 18 24 24 30 18M18 30 24 24 30 30" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="9" y="9" width="14" height="14" rx="5" fill="#65D6C4" />
        <rect x="25" y="9" width="14" height="14" rx="5" fill="#818CF8" />
        <rect x="9" y="25" width="14" height="14" rx="5" fill="#818CF8" />
        <rect x="25" y="25" width="14" height="14" rx="5" fill="#F28C78" />
        <circle cx="16" cy="16" r="2.3" fill="#202231" />
        <circle cx="32" cy="16" r="2.3" fill="#202231" />
        <circle cx="16" cy="32" r="2.3" fill="#202231" />
        <circle cx="32" cy="32" r="2.3" fill="#fff" />
        <circle cx="24" cy="24" r="3.3" fill="#fff" />
      </svg>
      {showWordmark && <span className="text-xl font-bold tracking-tight text-[#202231]">StaffGrid</span>}
    </span>
  );
}
