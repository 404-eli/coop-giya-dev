import PageTitle from "@/components/layout/PageTitle";
import ListCard from "@/components/ui/ListCard";
import Skeleton from "@/components/ui/Skeleton";
import StatGrid from "@/components/ui/StatGrid";

// Grey shapes the size of the real cards and items (section 9 of the plan).
export default function HelpLoading() {
  return (
    <div role="status" aria-label="Loading help requests">
      <PageTitle
        title="Asked for help"
        subtitle='Members who tapped "I need help with this" in their own app.'
      />
      <StatGrid>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[195px] rounded-stat" />
        ))}
      </StatGrid>
      <Skeleton className="mb-9 h-[53px] max-w-[680px] rounded-search" />
      <ListCard title="They came to you" subtitle="Loading requests…">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border-b border-rule px-7 pt-[22px] pb-6 last:border-b-0">
            <Skeleton className="h-5 w-64" />
            <Skeleton className="mt-4 h-5 w-full max-w-[520px]" />
            <div className="mt-4 flex gap-3">
              <Skeleton className="h-[50px] w-[133px]" />
              <Skeleton className="h-[50px] w-[160px]" />
            </div>
          </div>
        ))}
      </ListCard>
    </div>
  );
}
