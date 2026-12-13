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
  return (
    <StatCard
      label="Asked for help"
      value={formatNumber(count + added.length)}
      note={`${formatNumber(open)} unanswered`}
      noteTone="bad"
    />
  );
}
