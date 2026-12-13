import type { ComponentPropsWithoutRef } from "react";

type ButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className"> & {
  variant?: "default" | "soft";
};

const VARIANTS = {
  default: "border-border bg-card",
  soft: "border-violet-soft bg-violet-soft text-violet-ink",
};

// Click handlers come from the parent. Buttons that do nothing yet get none.
export default function Button({ variant = "default", type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-11 rounded-control border px-[22px] py-3 text-[16px] transition duration-150 hover:-translate-y-px hover:shadow-lift active:translate-y-0 active:scale-[0.97] active:shadow-none ${VARIANTS[variant]}`}
      {...rest}
    />
  );
}
