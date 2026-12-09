"use server";

// Lets client components ask for one member. It calls getMember from lib/data,
// so the data source stays in one place. Errors come back as a value, because a
// thrown error from a server function reaches the browser with its message removed.

import type { MemberDetail } from "@/lib/types";

import { getMember } from "./index";

export type MemberResult =
  | { status: "ok"; member: MemberDetail | null }
  | { status: "error" };

export async function loadMember(id: string): Promise<MemberResult> {
  if (typeof id !== "string" || id.length === 0 || id.length > 64) {
    return { status: "ok", member: null };
  }
  try {
    return { status: "ok", member: await getMember(id) };
  } catch {
    return { status: "error" };
  }
}
