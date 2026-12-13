import { formatTimeAgo, isBlank } from "@/lib/format";
import type { HelpRequest } from "@/lib/types";

import Button from "../ui/Button";
import DemoButton from "../ui/DemoButton";
import Tag from "../ui/Tag";

type HelpRequestItemProps = {
  request: HelpRequest;
  /** The time to measure "ago" from, in milliseconds. Comes from the page. */
  now: number;
  /** Leave both out to hide the buttons that change a request. */
  onAnswer?: () => void;
  onUndo?: () => void;
};

// Book a visit and Reply in the app are not built yet (plan section 12). They say so when clicked.
export default function HelpRequestItem({ request, now, onAnswer, onUndo }: HelpRequestItemProps) {
  const { name, barangay, topic, message, createdAt, status } = request;

  return (
    <li className="rise-in border-b border-rule px-7 pt-[22px] pb-6 transition-colors duration-150 last:border-b-0 hover:bg-violet-soft/25">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-[16px] font-semibold text-ink">{name}</span>{" "}
          <span className="text-[13.5px] text-muted">· {barangay}</span>{" "}
          <Tag label={topic} kind="topic" />
        </div>
        <time
          dateTime={createdAt}
          className="font-mono text-[12.5px] whitespace-nowrap text-muted"
        >
          {status === "answered" ? "Answered · " : ""}
          {formatTimeAgo(createdAt, now)}
        </time>
      </div>

      {isBlank(message) ? (
        <p className="mt-3 mb-4 text-[16px] text-muted">No message</p>
      ) : (
        <q className="mt-3 mb-4 block text-[16px] text-ink">{message}</q>
      )}

      <div className="flex flex-wrap gap-3">
        <DemoButton variant="soft" aria-label={`Book a visit with ${name}`}>
          Book a visit
        </DemoButton>
        <DemoButton aria-label={`Reply in the app to ${name}`}>Reply in the app</DemoButton>
        {onAnswer ? (
          <Button onClick={onAnswer} aria-label={`Mark the request from ${name} as answered`}>
            Mark answered
          </Button>
        ) : null}
        {onUndo ? (
          <Button onClick={onUndo} aria-label={`Mark the request from ${name} as unanswered`}>
            Undo answered
          </Button>
        ) : null}
      </div>
    </li>
  );
}
