import { scoreColor } from "@/lib/format";
import type { MemberDetail } from "@/lib/types";

import BasisTag from "./BasisTag";

const HOW: Record<NonNullable<MemberDetail["basis"]>, string> = {
  "credit + recent survey": "Half payment and savings, half survey.",
  "credit + old survey": "Half payment and savings, half survey. The survey answers are not recent.",
  "credit only": "Payment and savings only. No survey score.",
};

function Line({ label, score }: { label: string; score: number | null | undefined }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="text-[16px]">{label}</dt>
      <dd className="m-0 font-mono text-[15px] font-bold">
        {score ?? <span className="font-normal text-muted">No survey</span>}
      </dd>
    </div>
  );
}

/** The overall score and its two halves. Shows the engine's numbers as they are. */
export default function ScoreSummary({ member }: { member: MemberDetail }) {
  const { overallScore, creditScore, surveyScore, basis, limitedHistory } = member;
  if (overallScore === undefined || basis === undefined) return null;

  return (
    <>
      <div className="flex items-center gap-4">
        <b
          className="font-body text-[42px] leading-none font-bold"
          style={{ color: scoreColor(overallScore) }}
        >
          {overallScore}
        </b>
        <div>
          <BasisTag basis={basis} />
          <p className="m-0 text-[14px] text-muted">{HOW[basis]}</p>
        </div>
      </div>

      <dl className="mt-4 mb-0">
        <Line label="Payment and savings score" score={creditScore} />
        <Line label="Survey score" score={surveyScore} />
      </dl>

      {limitedHistory && (
        <p className="mt-2 mb-0 text-[14px] text-muted">
          Short payment history. Read this score with care.
        </p>
      )}
    </>
  );
}
