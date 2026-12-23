import type { Role } from "@/lib/profile";
type Props = { roles: Role[]; updatedRoles?: Role[]; onChange: (roles: Role[]) => void };
const empty: Role = { company: "", title: "", start: "", end: "", current: false, responsibilities: "" };

export function WorkExperience({ roles, updatedRoles, onChange }: Props): React.JSX.Element {
  function edit(index: number, patch: Partial<Role>): void {
    onChange(roles.map((role, i) => (i === index ? { ...role, ...patch } : role)));
  }
  return (
    <section className="space-y-6 border-b border-border py-8 sm:py-12">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Work Experience</h2>
        {roles.length < 3 && (
          <button
            type="button"
            className="flex cursor-pointer items-center gap-1 font-bold whitespace-nowrap text-accent hover:text-accent-dark"
            onClick={() => onChange([...roles, empty])}
          >
            <span aria-hidden="true" className="text-xl font-normal leading-none">
              +
            </span>
            Add role
          </button>
        )}
      </div>
      {!roles.length && (
        <p className="text-text-secondary">
          No roles added yet. You can skip this if you have no work experience.
        </p>
      )}
      {roles.map(({ company, title, current, start, end, responsibilities }, i) => {
        const field =
          "block min-w-0 w-full rounded-md border border-border bg-surface px-4 py-2 text-sm font-normal text-text-primary normal-case shadow-sm outline-accent disabled:bg-background disabled:text-text-muted disabled:shadow-none";
        const label = "flex min-w-0 flex-col gap-1.5 text-xs font-bold text-text-dark/90 uppercase";
        const updated = updatedRoles?.includes(roles[i]);
        return (
          <fieldset
            key={i}
            className={`grid min-w-0 grid-cols-1 gap-4 rounded-lg border bg-surface-secondary p-4 sm:grid-cols-2 sm:p-5 ${updated ? "border-accent" : "border-border"}`}
          >
            <legend className="sr-only">Role {i + 1}</legend>
            {updated && <span className="text-xs font-bold text-accent-dark sm:col-span-2">Updated role</span>}
            <label className={label}>
              Company Name
              <input
                className={field}
                value={company}
                onChange={(e) => edit(i, { company: e.target.value })}
              />
            </label>
            <label className={label}>
              Job Title
              <input
                className={field}
                value={title}
                onChange={(e) => edit(i, { title: e.target.value })}
              />
            </label>
            <label className={label}>
              Start Date
              <input
                type="month"
                value={start}
                onChange={(e) => edit(i, { start: e.target.value })}
                className={field}
              />
            </label>
            <div className={label}>
              <div className="flex flex-wrap justify-between gap-1">
                <label htmlFor={"end-" + i}>End Date</label>
                <label className="flex items-center gap-1.5 font-medium normal-case">
                  <input
                    type="checkbox"
                    className="size-3.5"
                    checked={current}
                    onChange={(e) => edit(i, { current: e.target.checked, end: "" })}
                  />
                  Currently working here
                </label>
              </div>
              <input
                id={"end-" + i}
                type="month"
                disabled={current}
                min={start}
                value={end}
                onChange={(e) => edit(i, { end: e.target.value })}
                className={field}
              />
            </div>
            <label className={label + " sm:col-span-2"}>
              Key Responsibilities
              <textarea
                rows={3}
                className={field}
                value={responsibilities}
                onChange={(e) => edit(i, { responsibilities: e.target.value })}
              />
            </label>

            <button
              type="button"
              className="cursor-pointer justify-self-start font-semibold text-error"
              onClick={() => onChange(roles.filter((_, index) => index !== i))}
            >
              Remove role
            </button>
          </fieldset>
        );
      })}
    </section>
  );
}
