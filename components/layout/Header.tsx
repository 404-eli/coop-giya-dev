// Branch names are placeholders until the branch list comes through lib/data.
const BRANCHES = ["Mintal Branch 1", "Tagum Main", "Panabo Branch"];
const CURRENT_BRANCH = BRANCHES[0];

export default function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule py-[22px] pr-12 pl-[52px] max-[900px]:px-5">
      <h1 className="m-0 font-head text-[26px] leading-[1.2] font-normal text-ink-2 max-[560px]:text-[20px]">
        Good Morning, {CURRENT_BRANCH}
      </h1>
      <div className="flex items-center gap-4">
        <div
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-full bg-avatar text-[18px]"
        >
          🍔
        </div>
        <select
          aria-label="Branch"
          defaultValue={CURRENT_BRANCH}
          className="min-h-11 cursor-pointer border-0 bg-transparent pr-1.5 font-head text-[20px] text-ink-2"
        >
          {BRANCHES.map((branch) => (
            <option key={branch} value={branch}>
              {branch}
            </option>
          ))}
        </select>
        {/* The button is 44 px for touch. The icon and red dot keep the prototype's 26 px. */}
        <button
          type="button"
          aria-label="Notifications"
          className="ml-[23px] grid size-11 place-items-center border-0 bg-transparent p-0"
        >
          <span className="relative block size-[26px]">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[26px] fill-bell">
              <path d="M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" />
            </svg>
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-[3px] size-[9px] rounded-full bg-notify"
            />
          </span>
        </button>
      </div>
    </header>
  );
}
