import EmptyState from "../ui/EmptyState";

// For the pages whose content is still to be settled (plan section 6.7 and 12).
export default function PlaceholderCard({ message = "Not part of this prototype" }: { message?: string }) {
  return (
    <section className="mt-[30px] overflow-hidden rounded-list border border-border bg-card">
      <EmptyState message={message} />
    </section>
  );
}
