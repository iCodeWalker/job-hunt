import { SearchControls } from "@/components/find-jobs/SearchControls";
import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsTable } from "@/components/find-jobs/JobsTable";

export default function FindJobsPage() {
  return (
    <main className="mx-auto grid w-[92.5%] max-w-[1332px] gap-6 py-8 text-sm">
      <h1 className="sr-only">Find Jobs</h1>
      <SearchControls />
      <JobFilters />
      <JobsTable />
    </main>
  );
}
