import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "inverse"
  | "inverse-secondary"
  | "signal"
  | "quiet";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-[color,background-color,border-color,transform] duration-150 ease-brand active:translate-y-px disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:translate-y-0";

const variants: Record<ButtonVariant, string> = {
  primary: "rounded-sm bg-ink text-paper hover:bg-ink-soft",
  secondary: "rounded-sm border border-line-strong bg-transparent text-ink hover:border-ink",
  ghost: "rounded-sm text-ink hover:bg-paper-2",
  /* For use on the ink surface only. Dedicated variants exist because class
     order cannot override a conflicting Tailwind utility. */
  inverse: "rounded-sm bg-paper text-ink hover:bg-paper-2",
  "inverse-secondary": "rounded-sm border border-paper/30 bg-transparent text-paper hover:border-paper",
  /* Direction D pills (Stage 18D): the public form's two buttons. Admin keeps
     the variants above untouched (D110). */
  signal: "rounded-full bg-signal px-6 text-white hover:bg-signal-ink",
  quiet: "rounded-full border border-d-line bg-white px-6 text-d-ink hover:border-signal hover:text-signal",
};


const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-small",
  lg: "h-12 px-6 text-body",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonStyles({ variant, size, className })} {...props} />;
}
