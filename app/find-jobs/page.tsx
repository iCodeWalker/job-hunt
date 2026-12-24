import { readView, resultsUrl, savedJobs, type Params } from "@/lib/job-results";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, createSupabaseServer } from "@/lib/supabase-server";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsTable } from "@/components/find-jobs/JobsTable";

type Props = { searchParams: Promise<Params> };

export default function FindJobsPage(props: Props): React.JSX.Element {
  return <Suspense fallback={<p className="py-8 text-center">Loading jobs...</p>}><SavedJobs {...props} /></Suspense>;
}

async function SavedJobs({ searchParams }: Props): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await createSupabaseServer(true);
  const view = readView(await searchParams);
  const { data, count, error } = await savedJobs(db, user.id, view);
  if (view.page > 1 && (error?.code === "PGRST103" || (!error && !data.length))) {
    redirect(resultsUrl(view));
  }
  return (
    <main className="mx-auto grid w-[92.5%] max-w-[1332px] gap-6 py-8 text-sm">
      <h1 className="sr-only">Find Jobs</h1>
      <SearchControls key={user.id} owner={user.id} />
      <JobFilters view={view} />
      {error ? <p role="alert">Could not load saved jobs. Refresh to try again.</p> : <JobsTable jobs={data} view={view} total={count ?? 0} />}
    </main>
  );
}
