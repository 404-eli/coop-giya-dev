import { formatMonthYear, formatNumber } from "@/lib/format";
import type { ScoreHistory } from "@/lib/types";

import ListCard from "../ui/ListCard";
import HistoryChart from "./HistoryChart";

type BranchHistoryProps = {
  months: string[];
  branch: ScoreHistory["branch"];
};

export default function BranchHistory({ months, branch }: BranchHistoryProps) {
  return (
    <div className="mt-[30px]">
      <ListCard
        title="The branch over time"
        subtitle={`Average credit score of the same ${formatNumber(branch.members)} members, those with a score in every month shown.`}
      >
        <div className="px-7 py-5 max-[700px]:px-4">
          <HistoryChart months={months} values={branch.average} label="Average credit score by month. The figures are listed below the chart." />
          <table className="mt-3 w-full border-collapse text-center text-[13px]">
            <thead>
              <tr className="text-muted">
                <th scope="col" className="py-1 text-left font-normal">Month</th>
                {months.map((m) => (
                  <th key={m} scope="col" className="py-1 font-normal">{formatMonthYear(m).slice(0, 3)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono text-ink">
              <tr className="border-t border-rule">
                <th scope="row" className="py-2 text-left font-body font-normal">Average score</th>
                {branch.average.map((v, i) => (
                  <td key={months[i]}>{v.toFixed(1)}</td>
                ))}
              </tr>
              <tr className="border-t border-rule">
                <th scope="row" className="py-2 text-left font-body font-normal">Services started</th>
                {branch.servicesStarted.map((v, i) => (
                  <td key={months[i]}>{formatNumber(v)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </ListCard>
    </div>
  );
}
