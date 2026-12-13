// What staff did with help requests in this browser: marked answered, or logged.
// There is no backend yet, so it is kept in localStorage and seen only here.

import { useSyncExternalStore } from "react";

import type { HelpRequest } from "@/lib/types";

export type HelpChanges = { answered: string[]; added: HelpRequest[] };

export const NO_CHANGES: HelpChanges = { answered: [], added: [] };

const KEY = "coopgiya.help.v1";

/** The requests from the data with this browser's changes applied, newest logged first. */
export function applyChanges(requests: HelpRequest[], changes: HelpChanges): HelpRequest[] {
  return [...changes.added, ...requests].map((request) =>
    changes.answered.includes(request.id) ? { ...request, status: "answered" } : request,
  );
}

let current: HelpChanges | null = null;
const listeners = new Set<() => void>();

function read(): HelpChanges {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved?.answered) && Array.isArray(saved?.added)) return saved;
  } catch {
    // Storage is blocked or the value is broken: start from no changes.
  }
  return NO_CHANGES;
}

function snapshot(): HelpChanges {
  current ??= read();
  return current;
}

function save(next: HelpChanges) {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: the change still holds until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  // Another tab on this computer made a change.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    current = read();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useHelpChanges(): HelpChanges {
  return useSyncExternalStore(subscribe, snapshot, () => NO_CHANGES);
}

export function markAnswered(id: string) {
  const now = snapshot();
  save({ ...now, answered: [...now.answered, id] });
}

export function undoAnswered(id: string) {
  const now = snapshot();
  save({ ...now, answered: now.answered.filter((a) => a !== id) });
}

export function logRequest(request: Omit<HelpRequest, "id" | "createdAt" | "status">) {
  const now = snapshot();
  const created = new Date();
  const added: HelpRequest = {
    ...request,
    id: `local-${created.getTime()}`,
    createdAt: created.toISOString(),
    status: "unanswered",
  };
  save({ ...now, added: [added, ...now.added] });
}

export function clearChanges() {
  save(NO_CHANGES);
}
