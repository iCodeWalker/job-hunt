import { useId, useState } from "react";

type Props = {
  label: string;
  placeholder: string;
  tags: string[];
  added?: string[];
  onChange: (tags: string[]) => void;
};

export function TagInput({ label, placeholder, tags, added, onChange }: Props): React.JSX.Element {
  const [draft, setDraft] = useState("");
  const id = useId();
  function add(): void {
    const next = [...tags];
    for (const value of draft.split(",")) {
      const tag = value.trim();
      if (tag && !next.some((item) => item.toLowerCase() === tag.toLowerCase())) next.push(tag);
    }
    onChange(next);
    setDraft("");
  }
  return (
    <div className="sm:col-span-2">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-bold text-text-dark/90 uppercase"
      >
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (!e.nativeEvent.isComposing && (e.key === "Enter" || e.key === ",")) {
              e.preventDefault();
              add();
            }
          }}
          className="min-w-0 flex-1 rounded-md border border-border px-4 py-2.5 shadow-sm outline-accent placeholder:text-text-primary/50"
        />
        <button
          type="button"
          onClick={add}
          className="cursor-pointer rounded-md bg-surface-tertiary px-4 font-semibold text-text-dark hover:bg-border"
        >
          Add
        </button>
      </div>
      {tags.length > 0 && (
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className={`flex max-w-full items-center gap-1 rounded-md border px-3 py-1.5 font-semibold wrap-anywhere ${added?.includes(tag) ? "border-accent bg-accent-muted" : "border-border bg-background"}`}
            >
              {added?.includes(tag) && <span className="sr-only">Added </span>}
              {tag}
              <button
                type="button"
                aria-label={"Remove " + tag}
                onClick={() => onChange(tags.filter((item) => item !== tag))}
                className="cursor-pointer text-text-primary/50 hover:text-error"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
