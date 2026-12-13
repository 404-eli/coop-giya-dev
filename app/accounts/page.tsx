import type { Metadata } from "next";
import PageTitle from "@/components/layout/PageTitle";
import PlaceholderCard from "@/components/layout/PlaceholderCard";

export const metadata: Metadata = { title: "Accounts" };

export default function AccountsPage() {
  return (
    <>
      <PageTitle title="Accounts" />
      <PlaceholderCard />
    </>
  );
}
