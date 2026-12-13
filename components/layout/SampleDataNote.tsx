import { engineAsOf, usingEngineData, usingSampleData } from "@/lib/data";
import { formatDate } from "@/lib/format";

// Plan section 8: every page shows this while sample or engine data is on.
export default function SampleDataNote() {
  if (usingEngineData) {
    return (
      <p className="mt-[18px] mb-0 text-[12px] text-muted">
        Synthetic demo data, as of {formatDate(engineAsOf)}
      </p>
    );
  }
  if (!usingSampleData) return null;
  return <p className="mt-[18px] mb-0 text-[12px] text-muted">Sample data</p>;
}
