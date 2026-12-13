"use client";

// Client component: the counts include what staff did in this browser.

import { formatNumber } from "@/lib/format";
import { useHelpChanges } from "@/lib/helpStore";

import StatCard from "../ui/StatCard";

type HelpStatCardProps = {
  count: number;
  unanswered: number;
};

export default function HelpStatCard({ count, unanswered }: HelpStatCardProps) {
  const { answered, added } = useHelpChanges();
  const open = Math.max(0, unanswered + added.length - answered.length);
  const total = count + added.length;
  return (
    <StatCard
      label="Asked for help"
      value={formatNumber(total)}
      share={total === 0 ? 0 : Math.round((open / total) * 100)}
      note={`${formatNumber(open)} unanswered`}
      noteTone="bad"
      detail={`of ${formatNumber(total)} requests`}
    />
  );
}
