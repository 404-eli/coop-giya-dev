"use client";

// Client component: only one branch has data. Picking another says so, and the
// list stays on the current branch so the screen never claims to show another.

import DemoNotice from "./DemoNotice";
import { useDemoNotice } from "./useDemoNotice";

type BranchSelectProps = { branches: string[]; current: string };

export default function BranchSelect({ branches, current }: BranchSelectProps) {
  const { shown, say } = useDemoNotice();
  return (
    <span className="relative inline-flex">
      <select
        aria-label="Branch"
        value={current}
        onChange={say}
        className="min-h-11 cursor-pointer rounded-control border-0 bg-transparent px-1.5 font-head text-[20px] text-ink-2 transition duration-150 hover:bg-violet-soft"
      >
        {branches.map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </select>
      <DemoNotice shown={shown} />
    </span>
  );
}
