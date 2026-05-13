import type { ReactNode } from "react";

export type IconProps = {
  size?: number;
  className?: string;
};

export type IconComponent = (props: IconProps) => ReactNode;

function IconBase({
  children,
  size = 18,
  className
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width={size}
    >
      {children}
    </svg>
  );
}

export function LayoutDashboard(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect height="7" rx="1.5" width="7" x="3" y="3" />
      <rect height="7" rx="1.5" width="7" x="14" y="3" />
      <rect height="7" rx="1.5" width="7" x="14" y="14" />
      <rect height="7" rx="1.5" width="7" x="3" y="14" />
    </IconBase>
  );
}

export function Store(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 10h16" />
      <path d="M5 10l1-5h12l1 5" />
      <path d="M6 10v9h12v-9" />
      <path d="M9 19v-5h6v5" />
    </IconBase>
  );
}

export function ClipboardList(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect height="17" rx="2" width="14" x="5" y="4" />
      <path d="M9 4a3 3 0 0 1 6 0" />
      <path d="M9 10h.01M12 10h4M9 14h.01M12 14h4M9 18h.01M12 18h4" />
    </IconBase>
  );
}

export function CalendarClock(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 2v4M17 2v4M4 9h16" />
      <rect height="18" rx="2" width="16" x="4" y="4" />
      <path d="M12 14v3l2 1" />
    </IconBase>
  );
}

export function FileDown(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M12 11v6M9 14l3 3 3-3" />
    </IconBase>
  );
}

export function ShieldCheck(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </IconBase>
  );
}

export function ChartNoAxesCombined(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 19V5M4 19h16" />
      <path d="M7 15l3-4 3 2 4-6" />
      <path d="M8 19v-3M12 19v-5M16 19v-8" />
    </IconBase>
  );
}

export function CreditCard(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect height="14" rx="2" width="18" x="3" y="5" />
      <path d="M3 10h18M7 15h3" />
    </IconBase>
  );
}

export function KeyRound(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l8-8M17 6l2 2M14 9l2 2" />
    </IconBase>
  );
}

export function ListChecks(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" />
      <path d="M10 6h11M10 12h11M10 18h11" />
    </IconBase>
  );
}

export function BellRing(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" />
      <path d="M10 21h4M4 4l2 2M20 4l-2 2" />
    </IconBase>
  );
}

export function BadgeCheck(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3l2.2 2.1 3-.2.7 2.9 2.5 1.6-1.3 2.7 1.3 2.7-2.5 1.6-.7 2.9-3-.2L12 21l-2.2-2.1-3 .2-.7-2.9-2.5-1.6 1.3-2.7-1.3-2.7 2.5-1.6.7-2.9 3 .2z" />
      <path d="M8.5 12l2.2 2.2 4.8-4.8" />
    </IconBase>
  );
}

export function UsersRound(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M16 21v-2a4 4 0 0 0-8 0v2" />
      <circle cx="12" cy="9" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.8M2 21v-2a4 4 0 0 1 3-3.8" />
    </IconBase>
  );
}

export function Bell(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" />
      <path d="M10 21h4" />
    </IconBase>
  );
}

export function CalendarPlus(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 2v4M17 2v4M4 9h16" />
      <rect height="18" rx="2" width="16" x="4" y="4" />
      <path d="M12 13v6M9 16h6" />
    </IconBase>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 18l6-6-6-6" />
    </IconBase>
  );
}

export function Download(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3v12M8 11l4 4 4-4M4 21h16" />
    </IconBase>
  );
}

export function Plus(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconBase>
  );
}

export function RefreshCcw(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3 12a9 9 0 0 1 15-6l3 3M21 12a9 9 0 0 1-15 6l-3-3" />
    </IconBase>
  );
}

export function Search(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </IconBase>
  );
}

export function Settings(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a8 8 0 0 0 .1-1l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1L15 6.5h-4L10.6 9a8 8 0 0 0-1.7 1l-2.4-1-2 3.5 2 1.5a8 8 0 0 0 .1 1l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 1.7 1l.4 2.5h4l.4-2.5a8 8 0 0 0 1.7-1l2.4 1 2-3.5z" />
    </IconBase>
  );
}

export function Sparkles(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3l1.4 4.1L17.5 8l-4.1 1.4L12 13.5l-1.4-4.1L6.5 8l4.1-1.4z" />
      <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z" />
      <path d="M5 13l.7 1.8L7.5 15.5l-1.8.7L5 18l-.7-1.8-1.8-.7 1.8-.7z" />
    </IconBase>
  );
}
