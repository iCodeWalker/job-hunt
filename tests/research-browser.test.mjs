import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

test("Stagehand verifies identity, limits visits, preserves partial results and always closes", async t => {
  const site = "https://example.com";
  let name = "Example", closed = 0, current;
  const visits = [];
  const page = {
    goto(url) {
      current = url;
      visits.push(url);
      return { ok: () => true };
    },
    url: () => current,
  };
  globalThis.FixtureBrowser = class {
    context = { activePage: () => page };
    init() {}
    async close() { closed++; }
    extract() {
      if (name === null || current.endsWith("/product")) throw new Error("Extraction failed");
      if (current !== site) return { keyPoints: ["Tools"], technologies: [], valuesOrCulture: [], notable: [] };
      return {
        companyName: name, oneLiner: "Example makes tools", productSummary: "", signals: [],
        pageLinks: [
          { kind: "about", url: "https://outside.org/team" },
          ...["careers", "blog", "about", "about", "product"].map(kind => ({ kind, url: site + "/" + kind })),
        ],
      };
    }
  };
  const hooks = registerHooks({
    resolve(name, ctx, next) {
      if (name === "@browserbasehq/stagehand")
        return { shortCircuit: true, url: "data:text/javascript,export const Stagehand=globalThis.FixtureBrowser" };
      if (name === "./browserbase" || name === "./company-domain") return next(name + ".ts", ctx);
      return next(name, ctx);
    },
  });
  t.after(() => { hooks.deregister(); delete globalThis.FixtureBrowser; });
  process.env.BROWSERBASE_API_KEY = "fixture";
  process.env.BROWSERBASE_PROJECT_ID = "fixture";
  const { browse } = await import("../lib/stagehand.ts");
  const pages = await browse(site, "Example");
  assert.deepEqual(visits, [site, site + "/about", site + "/product", site + "/blog"]);
  assert.deepEqual(pages.map(p => p.url), [site + "/", site + "/about", site + "/blog"]);
  name = "Other";
  assert.deepEqual(await browse(site, "Example"), []);
  name = null;
  assert.deepEqual(await browse(site, "Example"), []);
  assert.equal(closed, 3);
  assert.equal(visits.length, 6);
});
