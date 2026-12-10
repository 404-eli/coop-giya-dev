// Passes a test address through to lib/data/sample.ts. Opening any page with
// ?state=loading, ?state=empty, ?state=error, or ?state=missing makes the sample data
// act that way, so the states in section 9 of the plan can be looked at.
//
// A server function cannot see the address of the page it is serving, so this copies
// the choice into a request header that sample.ts reads. Any header a visitor sends
// themselves is removed first. With the sample switch off this does nothing.

import { NextResponse, type NextRequest } from "next/server";

const STATE_HEADER = "x-sample-state";
const STATES = ["loading", "empty", "error", "missing"];

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete(STATE_HEADER);

  if (process.env.NEXT_PUBLIC_USE_SAMPLE_DATA !== "false") {
    const state = request.nextUrl.searchParams.get("state");
    if (state && STATES.includes(state)) headers.set(STATE_HEADER, state);
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Pages only: skip Next's own files, the map boundary files, and the icon.
  matcher: ["/((?!_next/|geo/|favicon.ico).*)"],
};
