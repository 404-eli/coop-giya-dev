import PageTitle from "@/components/layout/PageTitle";
import ListCard from "@/components/ui/ListCard";
import Skeleton from "@/components/ui/Skeleton";
import StatGrid from "@/components/ui/StatGrid";

// Grey shapes the size of the real cards and rows (section 9 of the plan).
export default function BoardLoading() {
  return (
    <div role="status" aria-label="Loading members">
      <PageTitle
        title="Members needing attention"
        subtitle="Ranked by how far scores have fallen, not by loan size."
      />
      <StatGrid>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[195px] rounded-stat" />
        ))}
      </StatGrid>
      <Skeleton className="mb-9 h-[53px] max-w-[680px] rounded-search" />
      <ListCard title="Ranked by need" subtitle="Loading members…">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-start gap-6 border-b border-rule px-7 py-4 last:border-b-0">
            <Skeleton className="mt-1 h-4 w-6" />
            <div className="flex-1">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="mt-2 h-4 w-32" />
              <Skeleton className="mt-2 h-4 w-48" />
            </div>
            <Skeleton className="h-9 w-12" />
          </div>
        ))}
      </ListCard>
    </div>
  );
}
