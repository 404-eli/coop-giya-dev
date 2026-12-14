"use client";

import { useEffect, useRef, useState } from "react";

const SHOWN_MS = 2500;

/** `say` shows the message for a moment. `shown` is true while it is up. */
export function useDemoNotice() {
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function say() {
    window.clearTimeout(timer.current);
    setShown(true);
    timer.current = window.setTimeout(() => setShown(false), SHOWN_MS);
  }

  return { shown, say };
}
