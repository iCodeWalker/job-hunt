"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function ChartError(): React.JSX.Element {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="alert" className="text-center text-sm text-text-secondary">
      <p>Could not load this chart.</p>
      <button disabled={pending} className="mt-2 cursor-pointer font-medium text-accent-dark hover:underline"
        onClick={() => start(() => router.refresh())}>{pending ? "Retrying…" : "Retry"}</button>
    </div>
  );
}
