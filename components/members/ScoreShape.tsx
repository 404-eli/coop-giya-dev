import { scoreColor } from "@/lib/format";

// Same four numbers as ScoreParts in the plan's data contract (section 7).
type ScoreShapeProps = {
  parts: {
    dayToDay: number | null;
    resilience: number | null;
    goals: number | null;
    confidence: number | null;
  };
};

const MAX_BAR = 22; // px, the height of a score of 100
const MIN_BAR = 6; // px, so a very low score still shows

export default function ScoreShape({ parts }: ScoreShapeProps) {
  const { dayToDay, resilience, goals, confidence } = parts;
  const bars = [dayToDay, resilience, goals, confidence];

  const say = (score: number | null) => score ?? "not mentioned";

  return (
    <span
      role="img"
      aria-label={`Day to day ${say(dayToDay)}, Resilience ${say(resilience)}, Goals ${say(goals)}, Confidence ${say(confidence)}`}
      className="inline-flex flex-col items-center gap-1"
    >
      <span className="flex h-[22px] items-end gap-1" aria-hidden="true">
        {bars.map((score, i) =>
          // A part nobody mentioned is a short grey slot, never a low score.
          score === null ? (
            <i
              key={i}
              title="Not mentioned"
              className="block w-[9px] rounded-[1px] bg-track"
              style={{ height: MIN_BAR }}
            />
          ) : (
            <i
              key={i}
              className="block w-[9px] rounded-[1px]"
              style={{
                height: Math.max(MIN_BAR, (score / 100) * MAX_BAR),
                background: scoreColor(score),
              }}
            />
          ),
        )}
      </span>
      <span aria-hidden="true" className="font-mono text-[9px] tracking-[0.3em] text-muted">
        DRGC
      </span>
    </span>
  );
}
