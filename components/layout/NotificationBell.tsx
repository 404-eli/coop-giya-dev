"use client";

// Client component: notifications are not built, so a click says so.

import DemoNotice from "./DemoNotice";
import { useDemoNotice } from "./useDemoNotice";

export default function NotificationBell() {
  const { shown, say } = useDemoNotice();
  return (
    <span className="relative ml-[23px] inline-flex">
      {/* The button is 44 px for touch. The icon and red dot keep the prototype's 26 px. */}
      <button
        type="button"
        aria-label="Notifications"
        onClick={say}
        className="grid size-11 place-items-center rounded-full border-0 bg-transparent p-0 transition duration-150 hover:bg-violet-soft active:scale-95"
      >
        <span className="relative block size-[26px]">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[26px] fill-bell">
            <path d="M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" />
          </svg>
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-[3px] size-[9px] rounded-full bg-notify"
          />
        </span>
      </button>
      <DemoNotice shown={shown} />
    </span>
  );
}
