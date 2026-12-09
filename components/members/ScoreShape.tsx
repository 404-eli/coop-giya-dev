import { scoreColor } from "@/lib/format";

// Same four numbers as ScoreParts in the plan's data contract (section 7).
type ScoreShapeProps = {
  parts: {
    dayToDay: number;
    resilience: number;
    goals: number;
    confidence: number;
  };
};

const MAX_BAR = 22; // px, the height of a score of 100
const MIN_BAR = 6; // px, so a very low score still shows

export default function ScoreShape({ parts }: ScoreShapeProps) {
  const { dayToDay, resilience, goals, confidence } = parts;
  const bars = [dayToDay, resilience, goals, confidence];

  return (
    <span
      role="img"
      aria-label={`Day to day ${dayToDay}, Resilience ${resilience}, Goals ${goals}, Confidence ${confidence}`}
      className="inline-flex flex-col items-center gap-1"
    >
      <span className="flex h-[22px] items-end gap-1" aria-hidden="true">
        {bars.map((score, i) => (
          <i
            key={i}
            className="block w-[9px] rounded-[1px]"
            style={{
              height: Math.max(MIN_BAR, (score / 100) * MAX_BAR),
              background: scoreColor(score),
            }}
          />
        ))}
      </span>
      <span aria-hidden="true" className="font-mono text-[9px] tracking-[0.3em] text-muted">
        DRGC
      </span>
    </span>
  );
}
