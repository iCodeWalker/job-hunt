import Image from "next/image";
import agentLog from "@/public/images/agnet-log.png";

const panels = {
  search: {
    title: "Manage Your Job Search With Ease",
    image: "/images/jobs-lists.png",
    alt: "Jobs compared by company, match score, salary and source",
    items: [
      ["Find jobs that actually fit", "Search by title and location or paste a job link. Get matched roles you can quickly scan."],
      ["Know the Company Before You Apply", "Stop guessing what a company is about. JobHunt browses their site and gives you everything you need to apply with confidence."],
      ["Keep track of every application", "Keep a clear view of every job you’ve found, tailored. Your activity and progress all stay in one simple place."],
    ],
  },
  matching: {
    title: "Apply With More Confidence, Every Time",
    image: agentLog,
    alt: "Example agent log showing job scanning and filtering",
    items: [
      ["Understand your match score", "See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what’s missing."],
      ["AI-Powered Job Matching", "Stop guessing which jobs are worth applying to. JobHunt scores every role against your actual skills so you focus on the ones that matter."],
      ["Focus on the right roles", "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying."],
    ],
  },
};

type Props = { variant: keyof typeof panels };

export function FeaturePanel({ variant }: Props): React.JSX.Element {
  const panel = panels[variant];
  const search = variant === "search";
  return (
    <section className="grid border-y border-border-light lg:grid-cols-2">
      <div className="feature-copy">
        <h2 className="flex min-h-40 items-center py-8 pr-5 pl-5 text-balance text-[clamp(2rem,3.5vw,2.875rem)] leading-[1.14] font-semibold tracking-[-0.035em] sm:pl-[68px] lg:min-h-[224px]">
          {panel.title}
        </h2>
        {panel.items.map(([title, description], index) => (
          <div key={title} className="border-t border-border-light sm:pl-12">
            <div className={`flex min-h-[154px] flex-col justify-center gap-3 border-l pl-[23px] pr-5 py-3 ${index === (search ? 0 : 1) ? (search ? "border-accent" : "border-success-dark") : "border-transparent"}`}>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="text-text-secondary tracking-[-0.012em] sm:text-lg sm:leading-[30px]">{description}</p>
            </div>
          </div>
        ))}
      </div>
      <div className={`grid place-items-center bg-background px-6 py-12 ${search ? "lg:border-l lg:border-dashed lg:border-border-light" : "lg:order-first"}`}>
        <Image src={panel.image} alt={panel.alt} width={search ? 591 : 536} height={search ? 445 : 414} sizes="(max-width: 640px) 90vw, 591px" />
      </div>
    </section>
  );
}
