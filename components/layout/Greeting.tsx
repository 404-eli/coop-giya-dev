"use client";

// Client component: the greeting follows the clock. The page is built ahead of time,
// so the time of day can only be known in the browser.

import { useSyncExternalStore } from "react";

const CHECK_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, CHECK_MS);
  return () => window.clearInterval(timer);
}

function greetingNow() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  return hour < 18 ? "Good Afternoon" : "Good Evening";
}

/** Shown before the browser takes over. It is true at any hour. */
const greetingBeforeLoad = () => "Welcome";

export default function Greeting({ name }: { name: string }) {
  const greeting = useSyncExternalStore(subscribe, greetingNow, greetingBeforeLoad);
  return (
    <h1 className="m-0 font-head text-[26px] leading-[1.2] font-normal text-ink-2 max-[560px]:text-[20px]">
      {greeting}, {name}
    </h1>
  );
}
