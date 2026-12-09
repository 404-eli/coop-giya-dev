import { usingSampleData } from "@/lib/data";

// Plan section 8: every page shows this while NEXT_PUBLIC_USE_SAMPLE_DATA is on.
export default function SampleDataNote() {
  if (!usingSampleData) return null;
  return <p className="mt-[18px] mb-0 text-[12px] text-muted">Sample data</p>;
}
