import PageTitle from "@/components/layout/PageTitle";
import Skeleton from "@/components/ui/Skeleton";
import StatGrid from "@/components/ui/StatGrid";

export default function HomeLoading() {
  return (
    <div role="status" aria-label="Loading home">
      <PageTitle title="Home" />
      <StatGrid>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[195px] rounded-stat" />
        ))}
      </StatGrid>
      <Skeleton className="h-[640px] rounded-list" />
    </div>
  );
}
