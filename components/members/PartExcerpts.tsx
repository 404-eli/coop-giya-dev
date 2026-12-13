import type { SurveyExcerpt } from "@/lib/types";

/** The sentences behind one part score, word for word, each with its own rating. */
export default function PartExcerpts({ excerpts }: { excerpts: SurveyExcerpt[] }) {
  if (excerpts.length === 0) return null;
  return (
    <ul className="col-span-2 m-0 mt-2 list-none p-0">
      {excerpts.map((excerpt, i) => (
        <li key={i} className="mt-1.5 flex items-start justify-between gap-4 border-l-2 border-rule pl-3">
          <q className="text-[14px] leading-[1.5] text-muted">{excerpt.text}</q>
          <span className="shrink-0 font-mono text-[12px] text-muted">rated {excerpt.rating}</span>
        </li>
      ))}
    </ul>
  );
}
