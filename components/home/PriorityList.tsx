"use client";

// Client component: it opens the member panel. Rows arrive lowest score first.

import { useRef, useState } from "react";

import { bandColor } from "@/lib/format";
import type { MemberRow } from "@/lib/types";

import MemberDrawer from "../members/MemberDrawer";
import MemberTags from "../members/MemberTags";
import ListCard from "../ui/ListCard";

export default function PriorityList({ rows }: { rows: MemberRow[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  function close() {
    setOpenId(null);
    openerRef.current?.focus(); // back to the member that opened the panel
  }

  return (
    <div className="mt-[30px]">
      <ListCard title="Check on these first" subtitle="The lowest overall scores. Click a member to see more.">
        <ul className="m-0 list-none p-0">
          {rows.map((row) => (
            <li key={row.id} className="border-b border-rule last:border-b-0">
              <button
                type="button"
                className="flex w-full cursor-pointer items-start gap-5 border-0 bg-transparent px-7 py-4 text-left transition-[background-color,box-shadow,padding] duration-150 hover:bg-violet-soft/45 hover:pl-9 hover:pr-5 hover:shadow-[inset_4px_0_0_var(--color-violet)] active:bg-violet-soft"
                onClick={(event) => {
                  openerRef.current = event.currentTarget;
                  setOpenId(row.id);
                }}
              >
                <b className="w-9 shrink-0 font-mono text-[20px] font-bold" style={{ color: bandColor(row.tags) }}>
                  {row.overallScore}
                </b>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[16px] font-semibold text-ink">{row.name}</span>
                    <span className="text-[13.5px] text-muted">Brgy. {row.barangay}</span>
                    <MemberTags member={row} />
                  </span>
                  <span className="mt-1 block text-[14px] leading-[1.6] text-muted">{row.reasonShort}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </ListCard>
      {openId && <MemberDrawer key={openId} memberId={openId} onClose={close} />}
    </div>
  );
}
