"use client";

// Client component: it shows a short message after a click, then hides it.
// For features that are part of the proposal but not built.

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

import Button from "./Button";

type DemoButtonProps = Omit<ComponentPropsWithoutRef<typeof Button>, "onClick">;

const SHOWN_MS = 2500;

export default function DemoButton(props: DemoButtonProps) {
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function say() {
    window.clearTimeout(timer.current);
    setShown(true);
    timer.current = window.setTimeout(() => setShown(false), SHOWN_MS);
  }

  return (
    <span className="relative inline-flex">
      <Button {...props} onClick={say} />
      <span role="status" className="pointer-events-none absolute inset-0">
        {shown ? (
          <span className="fade-in grid h-full place-items-center rounded-control bg-ink px-1 text-center text-[13px] leading-tight text-card">
            Not in this demo yet
          </span>
        ) : null}
      </span>
    </span>
  );
}
