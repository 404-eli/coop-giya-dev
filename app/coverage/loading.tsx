import PageTitle from "@/components/layout/PageTitle";
import ListCard from "@/components/ui/ListCard";
import Skeleton from "@/components/ui/Skeleton";
import StatGrid from "@/components/ui/StatGrid";

// Grey shapes the size of the real cards and rows (section 9 of the plan).
export default function CoverageLoading() {
  return (
    <div role="status" aria-label="Loading coverage">
      <PageTitle title="Coverage" />
      <StatGrid>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[195px] rounded-stat" />
        ))}
      </StatGrid>
      <Skeleton className="mb-9 h-[53px] max-w-[680px] rounded-search" />
      <ListCard
        title="Surveyed against estimated"
        subtitle="Thin coverage quietly weakens every score in that barangay"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="border-b border-rule px-7 py-3.5 last:border-b-0">
            <Skeleton className="h-[42px] w-full" />
          </div>
        ))}
      </ListCard>
    </div>
  );
}
