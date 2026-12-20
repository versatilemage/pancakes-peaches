import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function Input({ label, id, className = "", ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <label className="flex flex-col gap-2 text-sm text-ink" htmlFor={inputId}>
      <span>{label}</span>
      <input
        id={inputId}
        className={`min-h-11 rounded-sm border border-fine-border bg-paper px-3 text-ink placeholder:text-soft-grey ${className}`}
        {...props}
      />
    </label>
  );
}
