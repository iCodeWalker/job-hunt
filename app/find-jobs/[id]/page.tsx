import { cache, Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServer, getCurrentUser } from "@/lib/supabase-server";
import { loadJob } from "@/lib/job-details";
import { readView, resultsUrl, type Params } from "@/lib/job-results";
import { JobInfo } from "@/components/job-details/JobInfo";

const requestTime = cache(() => Date.now());

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Params> };

export default function JobPage(props: Props): React.JSX.Element {
  return <Suspense fallback={<p className="py-8 text-center text-sm">Loading job details...</p>}><Details {...props} /></Suspense>;
}

async function Details({ params, searchParams }: Props): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const view = readView(await searchParams);
  const back = resultsUrl(view, view.page);
  const { data, error } = await loadJob(await createSupabaseServer(true), user.id, (await params).id);
  if (error) return (
    <main className="mx-auto p-8 text-center">
      <p role="alert">Could not load this job. Refresh to try again.</p>
      <Link href={back} className="text-accent">Back to Jobs</Link>
    </main>
  );
  if (!data) notFound();
  return <JobInfo job={data} owner={user.id} back={back} now={requestTime()} />;
}
