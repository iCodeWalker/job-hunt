import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"input">, "onChange"> & {
  label: string;
  options?: readonly string[];
  optionalChoice?: boolean;
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  wide?: boolean;
  muted?: boolean;
  updated?: boolean;
};

export function ProfileField({
  label,
  options,
  optionalChoice,
  onChange,
  wide,
  muted,
  updated,
  ...input
}: Props): React.JSX.Element {
  const style =
    "block w-full min-w-0 rounded-md border border-border px-4 py-2.5 text-sm font-normal normal-case outline-accent placeholder:text-text-primary/50 ";
  return (
    <label
      className={`flex min-w-0 flex-col gap-1.5 text-xs font-bold uppercase text-text-dark/90 ${wide ? "sm:col-span-2" : ""}`}
    >
      <span>
        {label}
        {updated && <span className="ml-2 rounded bg-accent-muted px-1.5 text-accent-dark normal-case">Updated</span>}
      </span>
      {options ? (
        <span className="relative">
          <select
            name={input.name}
            value={input.value}
            onChange={onChange}
            className={
              style + "cursor-pointer appearance-none bg-surface pr-10 text-text-primary shadow-sm"
            }
          >
            {optionalChoice && <option value="">Select…</option>}
            {options.map((option) => (
              <option key={option} value={option}>
                {option.replaceAll("_", " ").replace(/(^| )\w/g, (letter) => letter.toUpperCase())}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-text-secondary"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      ) : (
        <input
          {...input}
          onChange={onChange}
          className={
            style +
            (muted ? "bg-surface-secondary " : "bg-surface shadow-sm ") +
            (input.readOnly ? "text-text-secondary" : "text-text-primary")
          }
        />
      )}
    </label>
  );
}
