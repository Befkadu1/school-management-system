// Runs axe-core against each app route in a real browser and prints violations grouped by route and rule.
// Usage (dev server running in demo mode on :5173):
//   node frontend/scripts/a11y-scan.ts            # from the repo root
//   A11Y_URL=http://localhost:4173 node frontend/scripts/a11y-scan.ts
// Env: A11Y_JSON=<file> also writes the full results as JSON. A11Y_FAIL=1 exits 1 when any violation is found.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';
import type { AxeResults, Result } from 'axe-core';

const require = createRequire(import.meta.url);
const axeSource = require.resolve('axe-core/axe.min.js');

const BASE = process.env.A11Y_URL ?? 'http://localhost:5173';
const ROUTES = ['/', '/attendance', '/students', '/fees', '/assistant'];
// WCAG 2.x A and AA rules. axe 4.14 has no WCAG 2.2 Level A rules, so the 2.2 A criteria are not covered here.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const levelOf = (tags: string[]) => (tags.some((t) => /^wcag(2a|21a)$/.test(t)) ? 'A' : 'AA');

const print = (line: string) => process.stdout.write(`${line}\n`);

const browser = await chromium.launch();
// A11Y_DEVICE=phone scans the Pixel 7 viewport the e2e "phone" project uses.
const page = await browser.newPage(process.env.A11Y_DEVICE === "phone" ? { ...devices["Pixel 7"] } : {});
const incomplete: Record<string, number> = {};
const report: Record<string, AxeResults["violations"]> = {};

for (const route of ROUTES) {
  await page.goto(BASE + route);
  // Demo mode has no network calls, but wait for the app to render and for any lazy chunks to finish.
  await page.waitForLoadState('networkidle');
  await page.locator('#root > *').first().waitFor();
  await page.addScriptTag({ path: axeSource });
  const results = await page.evaluate(
    (tags) => (window as unknown as { axe: { run: (ctx: Document, opts: object) => Promise<AxeResults> } })
      .axe.run(document, { runOnly: { type: 'tag', values: tags } }),
    TAGS,
  );
  report[route] = results.violations;
  incomplete[route] = results.incomplete.reduce((n, i) => n + i.nodes.length, 0);
}
await browser.close();

const rows = Object.entries(report).flatMap(([route, violations]) =>
  violations.map((v: Result) => ({
    route, rule: v.id, impact: v.impact ?? 'n/a', level: levelOf(v.tags), nodes: v.nodes.length,
    wcag: v.tags.filter((t) => /^wcag\d+$/.test(t)).join(' '), help: v.help,
  })),
);

for (const route of ROUTES) {
  const mine = rows.filter((r) => r.route === route);
  print(`\n${route}: ${mine.length} rule(s), ${mine.reduce((n, r) => n + r.nodes, 0)} node(s); needs review (incomplete): ${incomplete[route]} node(s)`);
  for (const r of mine) print(`  [${r.level}] ${r.impact.padEnd(8)} ${r.rule.padEnd(28)} nodes=${String(r.nodes).padEnd(3)} ${r.wcag}`);
}
print(`\nTotal: ${rows.length} rule(s) across ${ROUTES.length} routes`);

if (process.env.A11Y_JSON) writeFileSync(process.env.A11Y_JSON, JSON.stringify(report, null, 2));
if (process.env.A11Y_FAIL === '1' && rows.length > 0) process.exitCode = 1;
