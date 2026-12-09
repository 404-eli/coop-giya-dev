type EmptyStateProps = {
  /** A plain line, such as "No unanswered requests". */
  message: string;
};

export default function EmptyState({ message }: EmptyStateProps) {
  return <p className="m-0 px-7 py-[60px] text-center text-muted">{message}</p>;
}
