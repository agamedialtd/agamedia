import { useId } from "react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const controlClass =
  "w-full rounded-xs border border-d-line bg-white px-3 py-2.5 text-body text-d-ink placeholder:text-d-muted/70 transition-colors duration-150 ease-brand hover:border-d-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:cursor-not-allowed disabled:bg-d-wash disabled:text-d-muted";

/**
 * Exported so admin filter bars can build a plain server-rendered form without
 * importing the field components (which call `useId` and therefore only work in
 * a client component). One class string, one source of truth.
 */
export const fieldControlClass = controlClass;


function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

type LabelProps = {
  label: string;
  hint?: string;
  error?: string;
};

function Hint({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  return (
    <>
      {hint ? (
        <p id={`${id}-hint`} className="text-small text-d-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-small text-danger">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: ComponentProps<"input"> & LabelProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={fieldId} className="text-small font-medium text-d-ink">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass, error && "border-danger")}
        {...props}
      />
      <Hint id={fieldId} hint={hint} error={error} />
    </div>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  id,
  rows = 4,
  className,
  ...props
}: ComponentProps<"textarea"> & LabelProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={fieldId} className="text-small font-medium text-d-ink">
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass, "resize-y", error && "border-danger")}
        {...props}
      />
      <Hint id={fieldId} hint={hint} error={error} />
    </div>
  );
}

export function SelectField({
  label,
  hint,
  error,
  id,
  className,
  children,
  ...props
}: ComponentProps<"select"> & LabelProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={fieldId} className="text-small font-medium text-d-ink">
        {label}
      </label>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass, "appearance-none pr-9", error && "border-danger")}
        {...props}
      >
        {children}
      </select>
      <Hint id={fieldId} hint={hint} error={error} />
    </div>
  );
}

export function CheckboxField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & LabelProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-start gap-3">
        <input
          id={fieldId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className="mt-1 size-4 shrink-0 accent-signal"
          {...props}
        />
        <label htmlFor={fieldId} className="text-small text-d-ink">
          {label}
        </label>
      </div>
      <Hint id={fieldId} hint={hint} error={error} />
    </div>
  );
}

export type RadioOption = {
  value: string;
  label: string;
  description?: string;
};

/**
 * Multi-select friendly option cards, used by the discovery form.
 * Uncontrolled by design: the form layer owns the state.
 */
export function RadioCardGroup({
  legend,
  name,
  options,
  hint,
  error,
  defaultValue,
  className,
}: {
  legend: string;
  name: string;
  options: RadioOption[];
  hint?: string;
  error?: string;
  defaultValue?: string;
  className?: string;
}) {
  const groupId = useId();

  return (
    <fieldset
      className={cn("flex flex-col gap-3", className)}
      aria-describedby={describedBy(groupId, hint, error)}
    >
      <legend className="text-small font-medium text-d-ink">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-d-line bg-white p-4 transition-colors duration-150 ease-brand hover:border-d-ink/30 has-[:checked]:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal motion-reduce:transition-none"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={defaultValue === option.value}
              className="mt-1 size-4 shrink-0 accent-signal"
            />
            <span className="flex flex-col gap-1">
              <span className="text-small font-medium text-d-ink">{option.label}</span>
              {option.description ? (
                <span className="text-small text-d-muted">{option.description}</span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
      <Hint id={groupId} hint={hint} error={error} />
    </fieldset>
  );
}
