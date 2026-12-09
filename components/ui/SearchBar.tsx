import type { ComponentPropsWithoutRef } from "react";

type SearchBarProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "className">;

// No state of its own. A client parent can pass value and onChange.
export default function SearchBar({
  placeholder = "Search",
  "aria-label": ariaLabel = "Search",
  ...rest
}: SearchBarProps) {
  return (
    <div className="relative mb-9 max-w-[680px]">
      <input
        type="search"
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full rounded-search border border-transparent bg-card py-4 pr-[52px] pl-6 font-head text-[15px] leading-[normal] placeholder:tracking-[0.04em] placeholder:text-faint focus:border-faint"
        {...rest}
      />
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[18px] size-5 -translate-y-1/2 fill-none stroke-faint stroke-[1.6]"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
    </div>
  );
}
