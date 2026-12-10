import PageTitle from "@/components/layout/PageTitle";
import ListCard from "@/components/ui/ListCard";
import Skeleton from "@/components/ui/Skeleton";
import StatGrid from "@/components/ui/StatGrid";

// Grey shapes the size of the real cards and the map (section 9 of the plan).
export default function HomeLoading() {
  return (
    <div role="status" aria-label="Loading the home page">
      <PageTitle
        title="Home"
        subtitle="Where Tagum Coop members are across the Philippines, and how many are fragile."
      />
      <StatGrid>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[195px] rounded-stat" />
        ))}
      </StatGrid>
      <ListCard
        title="Tagum Coop members by area"
        subtitle="Pick a region, province, or city, or click the map to zoom in. All branches combined."
      >
        <div className="px-7 pt-[18px] pb-5">
          <Skeleton className="mb-4 h-[70px] w-full" />
          <Skeleton className="h-[520px] w-full max-[560px]:h-[380px]" />
        </div>
      </ListCard>
    </div>
  );
}
