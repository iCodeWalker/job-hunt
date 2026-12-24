export function sessionParams(): { projectId: string; timeout: number; keepAlive: false } {
  const projectId = process.env.BROWSERBASE_PROJECT_ID;
  if (!projectId || !process.env.BROWSERBASE_API_KEY) throw new Error("Browser research unavailable");
  return { projectId, timeout: 120, keepAlive: false };
}
