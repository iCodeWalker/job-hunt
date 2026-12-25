type Props = { missing: string[]; percent: number };

function getProgressStatus(percent: number) {
  if (percent === 100) return { heading: "Profile complete", color: "text-success-dark" };
  if (percent >= 75) return { heading: "Almost there", color: "text-success" };
  if (percent >= 50) return { heading: "Looking good", color: "text-info-medium" };
  if (percent >= 25) return { heading: "Making progress", color: "text-warning" };
  return { heading: "Getting started", color: "text-error" };
}

export function ProfileProgress({ missing, percent }: Props): React.JSX.Element {
  const { heading, color } = getProgressStatus(percent);
  const complete = percent === 100;
  return (
    <section
      aria-live="polite"
      className={`flex flex-col-reverse items-center justify-between gap-5 rounded-xl border bg-surface p-5 shadow-sm sm:flex-row sm:p-8 border-current/20 ${color}`}
    >
      <div className="max-w-md">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5 shrink-0"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          >
            <circle cx="10" cy="10" r="8.3" />
            <path d={complete ? "M6 10l3 3 5-6" : "M10 6v4m0 3v.2"} />
          </svg>
          <span className="text-text-primary">{heading}</span>
        </h2>
        {!complete && (
          <>
            <p className="mt-2 leading-relaxed text-text-dark">
              Complete the missing fields to improve your chance of getting tailored matches and
              generating quality resumes.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {missing.map((label) => (
                <span
                  key={label}
                  className="rounded-sm bg-current/10 px-2 py-1 text-xs font-semibold tracking-wider uppercase"
                >
                  <span className="text-text-primary">{label}</span>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="relative grid size-24 shrink-0 place-items-center sm:size-36">
        <svg
          aria-hidden="true"
          viewBox="0 0 144 144"
          className="absolute inset-0 -rotate-90"
          fill="none"
          stroke="currentColor"
          strokeWidth="13"
        >
          <circle cx="72" cy="72" r="58.5" opacity=".15" />
          {percent > 0 && (
            <circle
              cx="72"
              cy="72"
              r="58.5"
              pathLength="100"
              strokeDasharray={percent + " 100"}
              strokeLinecap="round"
            />
          )}
        </svg>
        <strong className="text-xl font-extrabold text-text-primary sm:text-3xl">{percent}%</strong>
      </div>
    </section>
  );
}
