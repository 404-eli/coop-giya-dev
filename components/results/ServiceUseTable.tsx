import { formatNumber } from "@/lib/format";
import type { ServiceUse } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";

type ServiceUseTableProps = {
  services: ServiceUse[];
};

const TH =
  "px-[10px] py-3 text-left font-mono text-[10.5px] font-normal tracking-[0.14em] text-muted uppercase border-b border-rule";
const TD = "border-b border-rule px-[10px] py-4 align-top text-[14px] group-last/row:border-b-0";
const HIDE_NARROW = "max-[700px]:hidden";

const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "-" : ""}${formatNumber(Math.abs(n))}`;

/** A change and how many records it rests on. */
function Change({ value, records }: { value: string | null; records: number }) {
  return value === null ? (
    <span className="text-muted">Not enough data</span>
  ) : (
    <>
      <div className="font-mono text-[15px] text-ink">{value}</div>
      <div className="mt-0.5 text-[12px] text-muted">
        from {records} {records === 1 ? "record" : "records"}
      </div>
    </>
  );
}

export default function ServiceUseTable({ services }: ServiceUseTableProps) {
  return (
    <div className="mt-[30px]">
      <ListCard
        title="Service use, and what changed afterwards"
        subtitle="The 3 months after a service started, against the 3 months before. Each change is the middle value. Savings rose for most members in this period, with or without a service."
      >
        {services.length === 0 ? (
          <EmptyState message="No service records yet" />
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className={`${TH} pl-[22px]`}>Service</th>
                <th scope="col" className={`${TH} ${HIDE_NARROW}`}>Active</th>
                <th scope="col" className={`${TH} ${HIDE_NARROW}`}>Completed</th>
                <th scope="col" className={`${TH} ${HIDE_NARROW}`}>Stopped</th>
                <th scope="col" className={TH}>Regular savings</th>
                <th scope="col" className={TH}>On-time payments</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.serviceName} className="group/row">
                  <th scope="row" className={`${TD} pl-[22px] text-left font-semibold text-ink`}>
                    {s.serviceName}
                    <div className="mt-0.5 hidden text-[12px] font-normal text-muted max-[700px]:block">
                      {s.active} active, {s.completed} completed, {s.stopped} stopped
                    </div>
                  </th>
                  <td className={`${TD} ${HIDE_NARROW} font-mono`}>{s.active}</td>
                  <td className={`${TD} ${HIDE_NARROW} font-mono`}>{s.completed}</td>
                  <td className={`${TD} ${HIDE_NARROW} font-mono`}>{s.stopped}</td>
                  <td className={TD}>
                    <Change
                      value={s.savingsChange === null ? null : `PHP ${signed(s.savingsChange)}`}
                      records={s.comparedSavings}
                    />
                  </td>
                  <td className={TD}>
                    <Change
                      value={s.onTimeChange === null ? null : `${signed(s.onTimeChange)} points`}
                      records={s.comparedPayments}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListCard>
    </div>
  );
}
