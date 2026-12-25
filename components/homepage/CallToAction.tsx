import { TrackedLink } from "@/components/analytics/TrackedLink";

type Props = { href?: "/login" | "/dashboard"; placement: "hero" | "closing" | "header" };

export function CallToAction({ href, placement }: Props): React.JSX.Element {
  if (!href) {
    return <div aria-hidden="true" className="h-12 w-44 rounded-[6px] bg-surface-tertiary" />;
  }
  return (
    <div className="flex flex-wrap justify-center gap-4 text-base font-medium sm:text-lg">
      <TrackedLink event="cta_clicked" placement={placement} href={href} className="inline-flex items-center gap-2 whitespace-nowrap rounded-[6px] bg-linear-to-b from-text-darker to-text-slate px-6 py-2.5 text-surface hover:brightness-125">
        {href === "/dashboard" ? "Open dashboard" : "Get Started"}
        <svg aria-hidden="true" width="14" height="16" viewBox="0 0 14 16" className="fill-current opacity-50">
          <path d="M2 1 13 8 2 15Z" />
        </svg>
      </TrackedLink>
      {placement !== "header" && (
        <TrackedLink event="cta_clicked" placement={placement} href="/find-jobs" className="rounded-[6px] border border-border-muted bg-surface-secondary/70 px-6 py-[9px] text-text-black hover:bg-surface">
          Find Your First Match
        </TrackedLink>
      )}
    </div>
  );
}
