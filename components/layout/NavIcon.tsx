// Line icons for the sidebar menu, one per page. Drawn here, so no icon library.

export type NavIconName =
  | "home"
  | "board"
  | "help"
  | "results"
  | "coverage"
  | "settings"
  | "payment"
  | "accounts"
  | "helpCenter";

const ICONS: Record<NavIconName, React.ReactNode> = {
  // House
  home: (
    <>
      <path d="M3 11 12 3.5 21 11" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  // Heart with a pulse line: member financial health
  board: (
    <>
      <path d="M12 20.5C6 16.5 3 13 3 9a4.6 4.6 0 0 1 9-1.6A4.6 4.6 0 0 1 21 9c0 4-3 7.500-9 11.500Z" />
      <path d="M6.500 12H9l1.500-2.500 3 5L15 12h2.500" />
    </>
  ),
  // Speech bubble with a question mark
  help: (
    <>
      <path d="M4 4.500h16v12H11l-5 4v-4H4Z" />
      <path d="M9.800 8.800a2.200 2.200 0 1 1 3.200 2c-.7.4-1 .8-1 1.400" />
      <path d="M12 14.200v.1" />
    </>
  ),
  // Check mark in a circle
  results: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m7.500 12.500 3 3 6-6.500" />
    </>
  ),
  // Pie chart: how much of the membership has been reached
  coverage: (
    <>
      <path d="M11 4a8.500 8.500 0 1 0 9 9h-9Z" />
      <path d="M14.500 2.800V9.500h6.700a7 7 0 0 0-6.700-6.700Z" />
    </>
  ),
  // Sliders
  settings: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2.200" />
      <circle cx="9" cy="17" r="2.200" />
    </>
  ),
  // Card
  payment: (
    <>
      <rect x="3" y="5.500" width="18" height="13" rx="2.500" />
      <path d="M3 10h18M7 14.500h4" />
    </>
  ),
  // Two people
  accounts: (
    <>
      <circle cx="9" cy="8.500" r="3.300" />
      <path d="M3.500 19.500c0-3.300 2.500-5.500 5.500-5.500s5.500 2.200 5.500 5.500" />
      <path d="M15.500 5.500a3.200 3.200 0 0 1 0 6.200M17 14.500c2.200.6 3.500 2.400 3.500 5" />
    </>
  ),
  // Lifebuoy
  helpCenter: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.800" />
      <path d="m5.700 5.700 3.600 3.600M14.700 14.700l3.600 3.600M18.300 5.700l-3.600 3.600M9.300 14.700l-3.600 3.600" />
    </>
  ),
};

export default function NavIcon({
  name,
  className,
}: {
  name: NavIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {ICONS[name]}
    </svg>
  );
}
