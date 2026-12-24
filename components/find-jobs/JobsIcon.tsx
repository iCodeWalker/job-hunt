const paths = {
  back: "m15 6-6 6 6 6",
  external: "M14 3h7v7m0-7L10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
  dollar: "M12 2v20m5-17H9a3.5 3.5 0 0 0 0 7h6a3.5 3.5 0 0 1 0 7H6",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  briefcase: "M4 6h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM8 20V4q0-2 2-2h4q2 0 2 2v16",
  calendar: "M5 4h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM8 2v4m8-4v4M3 10h18",
  check: "m4 12 5 5L20 6",
  cross: "m6 6 12 12M6 18 18 6",
  document: "M14 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V8l-6-6Zm0 0v6h6M8 9h2m-2 4h8m-8 4h8",
  "Find Jobs": "M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM17 17l5 5",
  company: "M6 21V5q0-2 2-2h8q2 0 2 2v16M6 10H4q-2 0-2 2v7q0 2 2 2h16q2 0 2-2V9q0-2-2-2h-2M10 8h4m-4 4h4m-4 9v-3a2 2 0 0 1 4 0v3",
  sparkle: "M11 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2zM19 2v4m-2-2h4M5 20a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  down: "m6 9 6 6 6-6",
};

export function JobsIcon({ name, className }: { name: keyof typeof paths; className: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
