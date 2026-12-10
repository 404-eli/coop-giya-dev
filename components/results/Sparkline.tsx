// The six-month chart from the prototype, drawn by hand in SVG.
// Takers: a solid line for the first four months, dotted after. Matched members:
// a dotted grey line. The gap between the two is shaded, and the months sit below.
// The numbers come from the data. This file only turns them into positions.

type SparklineProps = {
  takers: number[];
  matched: number[];
  months: string[];
  /** Green when the product helps, red when it hurts. */
  tone: "good" | "bad";
  /** Read out by screen readers, such as the product name. */
  label: string;
};

const WIDTH = 600;
const HEIGHT = 92;
const PAD_X = 14;
/** The scale from the prototype. It widens only if a value falls outside it. */
const SCALE_LOW = 44;
const SCALE_HIGH = 58;
/** Months drawn as a solid line before the line turns dotted. */
const SOLID_POINTS = 4;

const LINE = { good: "stroke-good", bad: "stroke-bad" } as const;
const FILL = { good: "fill-good", bad: "fill-bad" } as const;

export default function Sparkline({ takers, matched, months, tone, label }: SparklineProps) {
  const count = Math.max(takers.length, matched.length);
  if (takers.length === 0 || matched.length === 0 || count < 2) {
    return <p className="m-0 text-[13.5px] text-muted">Not enough months to draw yet</p>;
  }

  const low = Math.min(SCALE_LOW, Math.floor(Math.min(...takers, ...matched)));
  const high = Math.max(SCALE_HIGH, Math.ceil(Math.max(...takers, ...matched)));
  const x = (i: number) => PAD_X + (i * (WIDTH - PAD_X * 2)) / (count - 1);
  const y = (v: number) => HEIGHT - 10 - ((v - low) / (high - low)) * (HEIGHT - 22);
  const line = (values: number[], from = 0) =>
    values.map((v, i) => `${x(i + from)},${y(v)}`).join(" ");

  const area = [
    ...takers.map((v, i) => `${x(i)},${y(v)}`),
    ...matched.map((v, i) => `${x(i)},${y(v)}`).reverse(),
  ].join(" ");

  const lastTaker = takers.length - 1;
  const lastMatched = matched.length - 1;

  return (
    <>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Six-month score gap for ${label}`}
        className="block h-[92px] w-full bg-bg"
      >
        <polygon points={area} fillOpacity={0.1} className={FILL[tone]} />
        <polyline
          points={line(matched)}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="3 4"
          vectorEffect="non-scaling-stroke"
          className="stroke-faint"
        />
        <polyline
          points={line(takers.slice(0, SOLID_POINTS))}
          fill="none"
          strokeWidth={2.5}
          vectorEffect="non-scaling-stroke"
          className={LINE[tone]}
        />
        {takers.length > SOLID_POINTS - 1 ? (
          <polyline
            points={line(takers.slice(SOLID_POINTS - 1), SOLID_POINTS - 1)}
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
            className={LINE[tone]}
          />
        ) : null}
        <circle cx={x(lastTaker)} cy={y(takers[lastTaker])} r={4} className={FILL[tone]} />
        <circle cx={x(lastMatched)} cy={y(matched[lastMatched])} r={3} className="fill-faint" />
      </svg>
      <div
        aria-hidden="true"
        className="flex justify-between px-2.5 pt-1 font-mono text-[11px] leading-[normal] text-faint"
      >
        {months.map((month) => (
          <span key={month}>{month}</span>
        ))}
      </div>
    </>
  );
}
