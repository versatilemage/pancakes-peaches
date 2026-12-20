import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

const variants = {
  primary:
    "bg-deep-wine text-paper hover:bg-[#6d3440] disabled:bg-muted-rose disabled:text-paper",
  secondary:
    "border border-fine-border bg-warm-sand text-ink hover:bg-[#dccbb8]",
  ghost: "text-ink hover:bg-warm-sand/70",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center rounded-sm px-4 text-sm font-medium tracking-wide transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
