export type TagKind =
  | "fragile"
  | "exposed"
  | "surveyed"
  | "estimated"
  | "topic"
  | "high"
  | "moderate"
  | "low";

type TagProps = {
  label: string;
  /**
   * Leave out to pick from the label: Fragile, Exposed, Surveyed, and Estimated
   * match by name, and anything else is a topic tag (Outside debt, Lost income).
   * Confidence tags need a kind: high, moderate, or low.
   */
  kind?: TagKind;
};

const KIND_BY_LABEL: Record<string, TagKind> = {
  Fragile: "fragile",
  Exposed: "exposed",
  Surveyed: "surveyed",
  Estimated: "estimated",
};

const COLORS: Record<TagKind, string> = {
  fragile: "bg-tag-fragile-bg text-tag-fragile-ink",
  exposed: "bg-tag-exposed-bg text-tag-exposed-ink",
  surveyed: "bg-tag-surveyed-bg text-tag-surveyed-ink",
  estimated: "bg-tag-estimated-bg text-tag-estimated-ink",
  topic: "bg-tag-topic-bg text-tag-topic-ink",
  high: "bg-tag-high-bg text-tag-high-ink",
  moderate: "bg-tag-moderate-bg text-tag-moderate-ink",
  low: "bg-tag-low-bg text-tag-low-ink",
};

const CONFIDENCE: TagKind[] = ["high", "moderate", "low"];

export default function Tag({ label, kind }: TagProps) {
  const resolved = kind ?? KIND_BY_LABEL[label] ?? "topic";

  // Confidence is a pill with a dot. Every other tag is a small square label.
  if (CONFIDENCE.includes(resolved)) {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] leading-[normal] tracking-[0.1em] uppercase before:size-[9px] before:rounded-full before:bg-current before:content-[''] ${COLORS[resolved]}`}
      >
        {label}
      </span>
    );
  }

  return (
    <span
      className={`mr-1 mb-1 inline-block rounded-control px-[7px] py-[5px] font-mono text-[10px] leading-none tracking-[0.12em] uppercase ${COLORS[resolved]}`}
    >
      {label}
    </span>
  );
}
