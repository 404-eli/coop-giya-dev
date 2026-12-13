import type { Metadata } from "next";
import PageTitle from "@/components/layout/PageTitle";
import PlaceholderCard from "@/components/layout/PlaceholderCard";

export const metadata: Metadata = { title: "Help" };

export default function HelpCenterPage() {
  return (
    <>
      <PageTitle title="Help" />
      <PlaceholderCard />
    </>
  );
}
