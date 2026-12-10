import type { Metadata } from "next";
import PageTitle from "@/components/layout/PageTitle";
import PlaceholderCard from "@/components/layout/PlaceholderCard";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentPage() {
  return (
    <>
      <PageTitle title="Payment" />
      <PlaceholderCard />
    </>
  );
}
