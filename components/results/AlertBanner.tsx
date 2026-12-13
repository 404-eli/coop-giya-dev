import { formatDate, isBlank } from "@/lib/format";
import type { ProductResult } from "@/lib/types";

type AlertBannerProps = {
  productName: string;
  flagged: NonNullable<ProductResult["flagged"]>;
};

// The red box at the bottom of the card for a product that is pulling members down.
export default function AlertBanner({ productName, flagged }: AlertBannerProps) {
  return (
    <section
      aria-label={`Flagged product: ${productName}`}
      className="relative border-t-2 border-alert-border bg-alert-bg pt-[18px] pr-7 pb-5 pl-12 text-alert-ink before:absolute before:top-[18px] before:bottom-5 before:left-5 before:w-1 before:rounded-xs before:bg-alert-ink before:content-['']"
    >
      <b className="mb-1 block text-[17px]">{productName} is pulling members down, not up</b>
      <p className="m-0 text-[13.5px] leading-[1.6]">
        {isBlank(flagged.text) ? "Explanation not ready yet" : flagged.text}
      </p>
      <small className="mt-4 block text-[12.5px] tracking-[0.04em] uppercase">
        Flagged {formatDate(flagged.date)} · Referred to {flagged.referredTo}
      </small>
    </section>
  );
}
