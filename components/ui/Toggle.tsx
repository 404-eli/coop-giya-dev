"use client";

// Client component: it holds which button is active.

import { useState } from "react";

type ToggleOption = { value: string; label: string };

type ToggleProps = {
  options: ToggleOption[];
  /** Names the group for screen readers, such as "Map shows". */
  label: string;
  /** Pass value and onChange to control it, or defaultValue to let it manage itself. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
};

export default function Toggle({ options, label, value, defaultValue, onChange }: ToggleProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;

  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = option.value === current;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => {
              setInner(option.value);
              onChange?.(option.value);
            }}
            className={`min-h-11 rounded-control border px-3.5 py-1.5 text-[14px] transition duration-150 active:scale-[0.96] ${
              on
                ? "border-violet-ink bg-violet-soft text-violet-ink"
                : "border-border bg-bg text-ink hover:-translate-y-px hover:border-violet-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
