// A short message under a header control that is not built yet. The parent must be
// positioned. The status region stays on the page so screen readers hear the text.
export default function DemoNotice({ shown }: { shown: boolean }) {
  return (
    <span role="status" className="pointer-events-none absolute top-full right-0 z-[900]">
      {shown ? (
        <span className="fade-in mt-1 block rounded-control bg-ink px-3 py-2 text-[13px] whitespace-nowrap text-card">
          Not in this demo yet
        </span>
      ) : null}
    </span>
  );
}
