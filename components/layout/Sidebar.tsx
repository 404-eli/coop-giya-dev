"use client";

// Client component: it needs the current route to pick the active tab.

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import logo from "@/assets/logo.png";
import NavIcon, { type NavIconName } from "@/components/layout/NavIcon";

type NavItem = { href: string; label: string; icon: NavIconName };

const MAIN_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/board", label: "FinHealth Board", icon: "board" },
  { href: "/help", label: "Asked for Help", icon: "help" },
  { href: "/did-it-work", label: "Did it Work", icon: "results" },
  { href: "/coverage", label: "Coverage", icon: "coverage" },
];

const FOOTER_ITEMS: NavItem[] = [
  { href: "/settings", label: "Settings", icon: "settings" },
  { href: "/payment", label: "Payment", icon: "payment" },
  { href: "/accounts", label: "Accounts", icon: "accounts" },
  { href: "/help-center", label: "Help", icon: "helpCenter" },
];

// Curved corners above and below the active tab (hidden on narrow screens).
const TAB_CORNERS =
  "before:pointer-events-none before:absolute before:right-0 before:-top-[26px] before:size-[26px] before:rounded-br-[26px] before:shadow-[8px_8px_0_8px_var(--color-bg)] " +
  "after:pointer-events-none after:absolute after:right-0 after:-bottom-[26px] after:size-[26px] after:rounded-tr-[26px] after:shadow-[8px_-8px_0_8px_var(--color-bg)] " +
  "max-[900px]:before:hidden max-[900px]:after:hidden";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar() {
  const pathname = usePathname();

  const renderItem = ({ href, label, icon }: NavItem) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={[
          "group relative flex h-[46px] items-center gap-3.5 rounded-l-tab px-5 transition-[background-color,color,padding] duration-200",
          "font-head text-[14px] leading-none font-medium tracking-[0.02em] no-underline",
          "max-[900px]:h-11 max-[900px]:rounded-[24px]",
          // Inset ring: the default outside ring would blend into the violet menu.
          "focus-visible:-outline-offset-2",
          active
            ? `bg-bg text-violet-ink focus-visible:outline-violet-ink ${TAB_CORNERS}`
            : "text-card hover:bg-card/8 hover:pl-6 focus-visible:outline-card max-[900px]:hover:pl-5",
        ].join(" ")}
      >
        <span
          className={`grid size-7 flex-none place-items-center rounded-[8px] transition-transform duration-200 motion-safe:group-hover:scale-110 ${
            active ? "bg-violet-ink text-card" : "bg-card text-violet"
          }`}
        >
          <NavIcon name={icon} className="size-[18px]" />
        </span>
        {label}
      </Link>
    );
  };

  return (
    <aside className="sticky top-0 flex h-screen flex-col overflow-y-auto rounded-br-menu bg-violet pt-[26px] pr-0 pb-10 pl-5 max-[900px]:static max-[900px]:h-auto max-[900px]:rounded-b-[24px] max-[900px]:p-4">
      <Image
        src={logo}
        alt="CoopGiya, giya para sa kooperatiba"
        loading="eager"
        className="mb-8 ml-2 h-auto w-[205px] flex-none max-[900px]:hidden"
      />
      <nav
        aria-label="Main"
        className="flex flex-col max-[900px]:flex-row max-[900px]:flex-wrap max-[900px]:gap-1"
      >
        {MAIN_ITEMS.map(renderItem)}
        <div aria-hidden="true" className="h-[120px] max-[900px]:hidden" />
        {FOOTER_ITEMS.map(renderItem)}
      </nav>
    </aside>
  );
}
