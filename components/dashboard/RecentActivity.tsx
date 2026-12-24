import type { ActivityFeed } from "@/lib/dashboard-activity";
import { dateFound } from "@/lib/job-details";

const colors = {
  search: "bg-info ring-info-light",
  research: "bg-success-alt ring-success-light",
};

export function RecentActivity({ feed, now }: { feed: ActivityFeed; now: number }): React.JSX.Element {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface shadow-sm">
      <h2 className="border-b border-border px-6 py-5 text-base font-semibold">Recent Activity</h2>
      {feed.incomplete && (
        <p role="alert" className="px-6 pt-6 text-sm text-text-secondary">
          {feed.entries.length ? "Some activity could not be loaded." : "Could not load recent activity."}{" "}
          <a href="/dashboard" className="text-accent-dark underline">Try again</a>
        </p>
      )}
      {!feed.incomplete && !feed.entries.length && (
        <p className="p-6 text-sm text-text-secondary">Your completed searches and company research will appear here.</p>
      )}
      {feed.entries.length > 0 && (
        <ol className="space-y-6 p-6">
          {feed.entries.map(({ id, kind, label, timestamp }) => (
            <li key={id} className="relative border-l-2 border-border pl-6">
              <span aria-hidden="true" className={"absolute top-2 -left-[5px] size-2 rounded-full ring-[3px] " + colors[kind]} />
              <p className="text-sm font-medium wrap-anywhere">{label}</p>
              <time dateTime={timestamp} className="mt-1 block text-xs text-text-muted">{dateFound(timestamp, now)}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
