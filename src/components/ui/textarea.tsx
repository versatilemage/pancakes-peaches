import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
};

export function Textarea({
  label,
  id,
  className = "",
  ...props
}: TextareaProps) {
  const textareaId = id ?? props.name;

  return (
    <label className="flex flex-col gap-2 text-sm text-ink" htmlFor={textareaId}>
      <span>{label}</span>
      <textarea
        id={textareaId}
        className={`min-h-32 rounded-sm border border-fine-border bg-paper px-3 py-3 text-ink placeholder:text-soft-grey ${className}`}
        {...props}
      />
    </label>
  );
}
