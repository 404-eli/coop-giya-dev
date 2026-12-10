import type { Metadata } from "next";
import PageTitle from "@/components/layout/PageTitle";
import PlaceholderCard from "@/components/layout/PlaceholderCard";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Settings" />
      <PlaceholderCard />
    </>
  );
}
