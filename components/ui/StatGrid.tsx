import type { ReactNode } from "react";

type StatGridProps = {
  children: ReactNode;
  /** "small" is the Did it Work layout: 42 px numbers and taller labels. */
  size?: "default" | "small";
};

export default function StatGrid({ children, size = "default" }: StatGridProps) {
  return (
    <dl
      data-size={size}
      className="stagger group mt-[30px] mb-10 grid grid-cols-4 gap-[34px] max-[1200px]:gap-[18px] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1"
    >
      {children}
    </dl>
  );
}
