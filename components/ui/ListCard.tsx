import { useId, type ReactNode } from "react";

type ListCardProps = {
  title: string;
  subtitle?: string;
  /** Optional slot on the right of the header, such as a Toggle or buttons. */
  action?: ReactNode;
  children?: ReactNode;
};

export default function ListCard({ title, subtitle, action, children }: ListCardProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="rise-in overflow-hidden rounded-list border border-border bg-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule px-7 pt-7 pb-3.5">
        {/* On a phone the toggle drops under the title instead of squeezing it. */}
        <div className="flex-[1_1_240px]">
          <h3
            id={titleId}
            className="m-0 font-body text-[18px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink"
          >
            {title}
          </h3>
          {subtitle ? <p className="mt-1 mb-0 text-[14px] text-muted">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
