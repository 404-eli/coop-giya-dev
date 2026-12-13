import PageTitle from "@/components/layout/PageTitle";
import ListCard from "@/components/ui/ListCard";
import Skeleton from "@/components/ui/Skeleton";
import StatGrid from "@/components/ui/StatGrid";

// Grey shapes the size of the real cards and rows (section 9 of the plan).
export default function DidItWorkLoading() {
  return (
    <div role="status" aria-label="Loading product results">
      <PageTitle
        title="Did it work?"
        subtitle="Members who got a recommendation 3 or 6 months ago, against members who didn't."
      />
      <StatGrid size="small">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[215px] rounded-stat" />
        ))}
      </StatGrid>
      <Skeleton className="mb-9 h-[53px] max-w-[680px] rounded-search" />
      <ListCard
        title="What each product does to health, month by month"
        subtitle="Each product's takers, against similar members who didn't take it"
      >
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-start gap-6 border-b border-rule px-7 py-4 last:border-b-0">
            <Skeleton className="mt-1 h-4 w-6" />
            <div className="w-56">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="mt-2 h-4 w-36" />
            </div>
            <Skeleton className="h-16 w-28" />
            <Skeleton className="h-[92px] flex-1 max-[900px]:hidden" />
          </div>
        ))}
      </ListCard>
    </div>
  );
}
