type SkeletonProps = {
  /** Size and shape, such as "h-6 w-40". */
  className?: string;
};

// A grey placeholder shape for loading states. The pulse stops for people who
// ask for reduced motion (see globals.css).
export default function Skeleton({ className = "" }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded-control bg-track ${className}`} />;
}
