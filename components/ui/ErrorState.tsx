import Button from "./Button";

type ErrorStateProps = {
  /** Called when the retry button is pressed. */
  onRetry: () => void;
};

export default function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 px-7 py-[60px] text-center">
      <p className="m-0 text-muted">Couldn&apos;t load this. Try again.</p>
      <Button onClick={onRetry}>Retry</Button>
    </div>
  );
}
