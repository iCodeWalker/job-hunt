const paths = {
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
