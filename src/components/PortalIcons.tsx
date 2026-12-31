interface IconProps {
  className?: string;
  strokeWidth?: number;
}

const baseProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function AtomIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(35 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(90 12 12)" />
    </svg>
  );
}

export function SigmaIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M18 5H6l6 7-6 7h12" />
    </svg>
  );
}

export function FlaskIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M10 3h4M10 3v6l-5.2 9A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3L14 9V3" />
      <path d="M7.5 15h9" />
    </svg>
  );
}

export function LeafIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export function CodeIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="m16 18 6-6-6-6M8 6l-6 6 6 6M14 4l-4 16" />
    </svg>
  );
}

export function BookTextIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      <path d="M8 7h8M8 11h6" />
    </svg>
  );
}

export function GlobeIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 4 9.5 14.5 14.5 0 0 1-4 9.5 14.5 14.5 0 0 1-4-9.5 14.5 14.5 0 0 1 4-9.5Z" />
    </svg>
  );
}

export function TrendingUpIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

export function LandmarkIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M3 21h18M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M12 3l9 5H3l9-5Z" />
    </svg>
  );
}

export function UsersIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function CompassIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" />
    </svg>
  );
}

export function MoonStarIcon({ className = "w-5 h-5", strokeWidth }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps} strokeWidth={strokeWidth ?? baseProps.strokeWidth}>
      <path d="M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      <path d="M18.5 3.5v4M16.5 5.5h4" />
    </svg>
  );
}

export function SearchIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <circle cx="11" cy="11" r="7.5" />
      <path d="m20.5 20.5-4.1-4.1" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowDownIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}

export function CheckCircleIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="m8.5 12.3 2.4 2.4 4.8-5" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function XIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function MenuIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function LightbulbIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M12 2a7 7 0 0 1 4 12.7c-.6.5-1 1.2-1 2v.3H9v-.3c0-.8-.4-1.5-1-2A7 7 0 0 1 12 2Z" />
      <path d="M9.5 21h5M10 17h4" />
    </svg>
  );
}

export function SparklesIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="m12 3-1.9 5.8L4.3 10.7l5.8 1.9L12 18.4l1.9-5.8 5.8-1.9-5.8-1.9L12 3Z" />
      <path d="M5 3v4M3 5h4M19 17v4M17 19h4" />
    </svg>
  );
}

export function LayersIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="m12 2 9.5 5L12 12 2.5 7 12 2Z" />
      <path d="m2.5 12 9.5 5 9.5-5M2.5 17 12 22l9.5-5" />
    </svg>
  );
}

export function RocketIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

export function BookOpenIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

export function PrinterIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect width="12" height="8" x="6" y="14" />
    </svg>
  );
}

export function RotateCcwIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function SmartphoneIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <rect width="14" height="20" x="5" y="2" rx="2.5" />
      <path d="M12 18h.01" />
    </svg>
  );
}

export function GraduationCapIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
      <path d="M22 10v6" />
    </svg>
  );
}

export function CalculatorIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <rect width="16" height="20" x="4" y="2" rx="2.5" />
      <path d="M8 6h8M8 10h2M14 10h2M8 14h2M14 14h2M8 18h2M14 18h2" />
    </svg>
  );
}

export function StarOctagonIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        rx="1.5"
        transform="rotate(45 12 12)"
      />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  );
}

export function ClipboardCheckIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <rect width="14" height="17" x="5" y="4.5" rx="2" />
      <path d="M9 4.5V3.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
      <path d="m9 13 2 2 4-4" />
    </svg>
  );
}

export function SlidersIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="9" cy="6" r="2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="11" cy="18" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function EyeIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c6.4 0 10 8 10 8a17.6 17.6 0 0 1-3.17 4.35" />
      <path d="M6.61 6.61A17.7 17.7 0 0 0 2 12s3.6 7 10 7a10.9 10.9 0 0 0 5.39-1.61" />
      <path d="M14.12 14.12a3 3 0 0 1-4.24-4.24" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );
}

export function LockIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...baseProps}>
      <rect width="16" height="11" x="4" y="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function SubjectIcon({
  iconKey,
  className = "w-6 h-6",
  strokeWidth,
}: {
  iconKey?: string;
  className?: string;
  strokeWidth?: number;
}) {
  switch (iconKey) {
    case "atom":
      return <AtomIcon className={className} strokeWidth={strokeWidth} />;
    case "sigma":
      return <SigmaIcon className={className} strokeWidth={strokeWidth} />;
    case "flask":
      return <FlaskIcon className={className} strokeWidth={strokeWidth} />;
    case "leaf":
      return <LeafIcon className={className} strokeWidth={strokeWidth} />;
    case "code":
      return <CodeIcon className={className} strokeWidth={strokeWidth} />;
    case "book-text":
      return <BookTextIcon className={className} strokeWidth={strokeWidth} />;
    case "globe":
      return <GlobeIcon className={className} strokeWidth={strokeWidth} />;
    case "trending-up":
      return <TrendingUpIcon className={className} strokeWidth={strokeWidth} />;
    case "landmark":
      return <LandmarkIcon className={className} strokeWidth={strokeWidth} />;
    case "users":
      return <UsersIcon className={className} strokeWidth={strokeWidth} />;
    case "compass":
      return <CompassIcon className={className} strokeWidth={strokeWidth} />;
    case "moon-star":
      return <MoonStarIcon className={className} strokeWidth={strokeWidth} />;
    default:
      return <BookOpenIcon className={className} />;
  }
}
