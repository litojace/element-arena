import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { build } from "vite";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { legalPages } from "../../apps/client/build-tools/legal-pages";
import { TERMS_VERSION } from "../../packages/shared/src/terms";
import {
  fillLegalPages,
  LEGAL_NAME_PLACEHOLDER,
  SAMPLE_NAME,
} from "../../scripts/legal-name.mjs";

// The legal name comes from a Render setting when the site is built
// (scripts/legal-name.mjs). Every name here is made up.
const PUBLIC = path.resolve(__dirname, "../../apps/client/public");
const PAGE = `<p>Run by ${LEGAL_NAME_PLACEHOLDER}. Yes, ${LEGAL_NAME_PLACEHOLDER}.</p>`;
let folder: string;
const read = (file: string) => readFileSync(path.join(folder, file), "utf8");

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "legal-name-"));
  mkdirSync(path.join(folder, "terms"));
  writeFileSync(path.join(folder, "terms/index.html"), PAGE);
  writeFileSync(path.join(folder, "other.html"), "<p>No name here.</p>");
});
afterEach(() => {
  rmSync(folder, { recursive: true });
  vi.restoreAllMocks();
});

it("puts the name on every page with a place for it, and prints nothing", () => {
  const said = (["log", "info", "warn", "error"] as const).map((way) =>
    vi.spyOn(console, way).mockImplementation(() => {}),
  );
  const env = { RENDER: "true", LEGAL_NAME: " Río O'Test & Sons $& " };
  expect(fillLegalPages(folder, env)).toEqual([
    path.join("terms", "index.html"),
  ]);
  expect(read("terms/index.html")).toBe(
    "<p>Run by Río O'Test &amp; Sons $&amp;. Yes, Río O'Test &amp; Sons $&amp;.</p>",
  );
  expect(read("other.html")).toBe("<p>No name here.</p>");
  for (const spy of said) expect(spy).not.toHaveBeenCalled();
});

it.each([
  ["missing", undefined],
  ["empty", "  "],
  ["a placeholder", "[Zed Testperson]"],
  ["the pages' own placeholder", LEGAL_NAME_PLACEHOLDER],
  ["no letters", "---"],
])("stops Render's build when the name is %s", (_why, LEGAL_NAME) => {
  let message = "";
  try {
    fillLegalPages(folder, { RENDER: "true", LEGAL_NAME });
  } catch (error) {
    message = (error as Error).message;
  }
  expect(message).toContain("Set it in Render");
  // Build logs are kept: they say what is wrong, never what was typed.
  expect(message).not.toContain("Testperson");
  expect(read("terms/index.html")).toBe(PAGE);
});

it("a build that serves no players shows a sample, not a blank", () => {
  fillLegalPages(folder, {});
  expect(read("terms/index.html")).toContain(SAMPLE_NAME);
});

it("a site without such a page builds without the setting", () => {
  rmSync(path.join(folder, "terms"), { recursive: true });
  expect(fillLegalPages(folder, { RENDER: "true" })).toEqual([]);
});

it.each([
  ["ios", false],
  ["android", false],
  ["production", true],
])("the %s build carries the pages: %s", async (mode, carries) => {
  const publicDir = path.join(folder, "public");
  mkdirSync(publicDir);
  for (const page of ["terms", "privacy", "support"])
    writeFileSync(path.join(publicDir, `${page}.html`), PAGE);
  writeFileSync(path.join(folder, "entry.js"), "export {};");
  await build({
    root: folder,
    mode,
    configFile: false,
    logLevel: "silent",
    publicDir,
    build: { rollupOptions: { input: path.join(folder, "entry.js") } },
    plugins: [legalPages(mode)],
  });
  for (const page of ["terms", "privacy", "support"])
    expect(existsSync(path.join(folder, `dist/${page}.html`)), page).toBe(
      carries,
    );
  // The website's are filled in.
  if (carries) expect(read("dist/terms.html")).toContain(SAMPLE_NAME);
});

// The pages in this public repository (docs/terms-of-use.md).
it.each(["terms", "privacy"])("%s.html is ready to publish", (name) => {
  const html = readFileSync(path.join(PUBLIC, `${name}.html`), "utf8");
  expect(html.split(LEGAL_NAME_PLACEHOLDER)).toHaveLength(2);
  expect(html).not.toMatch(/\[Open|<mark|draft|noindex/i);
});

it("the Terms say the day the game asks for", () => {
  const day = new Date(`${TERMS_VERSION}T00:00:00Z`).toLocaleDateString(
    "en-US",
    { timeZone: "UTC", dateStyle: "long" },
  );
  expect(readFileSync(path.join(PUBLIC, "terms.html"), "utf8")).toContain(
    `Effective ${day}`,
  );
});

// The privacy page's date can move without the Terms' (docs/terms-of-use.md).
it.each(["terms", "privacy"])(
  "%s.html says one day, top and bottom",
  (name) => {
    const html = readFileSync(path.join(PUBLIC, `${name}.html`), "utf8");
    const days = html.match(/Effective [A-Z][a-z]+ \d{1,2}, \d{4}/g) ?? [];
    expect(days).toHaveLength(2);
    expect(new Set(days).size, days.join(" / ")).toBe(1);
  },
);
