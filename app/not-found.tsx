import type { Metadata } from "next";
import Link from "next/link";

import PageTitle from "@/components/layout/PageTitle";

export const metadata: Metadata = { title: "Page not found" };

// Shows for any address that is not a page. The menu and header stay in place.
export default function NotFound() {
  return (
    <>
      <PageTitle title="Page not found" />
      <section className="mt-[30px] overflow-hidden rounded-list border border-border bg-card">
        <div className="flex flex-col items-center gap-4 px-7 py-[60px] text-center">
          <p className="m-0 text-muted">We couldn&apos;t find that page.</p>
          <Link
            href="/home"
            className="inline-flex min-h-11 items-center rounded-control border border-violet-soft bg-violet-soft px-[22px] py-3 text-[16px] text-violet-ink no-underline"
          >
            Go to Home
          </Link>
        </div>
      </section>
    </>
  );
}
