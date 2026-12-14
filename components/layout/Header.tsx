import BranchSelect from "./BranchSelect";
import Greeting from "./Greeting";
import NotificationBell from "./NotificationBell";

// Branch names are placeholders until the branch list comes through lib/data.
const BRANCHES = ["Mintal Branch 1", "Tagum Main", "Panabo Branch"];
const CURRENT_BRANCH = BRANCHES[0];

export default function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule py-[22px] pr-12 pl-[52px] max-[900px]:px-5">
      <Greeting name={CURRENT_BRANCH} />
      <div className="flex items-center gap-4">
        {/* The branch's initials. */}
        <div
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-full bg-violet-soft font-head text-[13px] font-medium text-violet-ink"
        >
          MB
        </div>
        <BranchSelect branches={BRANCHES} current={CURRENT_BRANCH} />
        <NotificationBell />
      </div>
    </header>
  );
}
