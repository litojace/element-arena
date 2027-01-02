// Puts approved legal drafts (apps/client/legal-drafts/) in place of the live
// pages, in this checkout. They reach players when the change is merged, and
// the owner says yes to that first (docs/terms-of-use.md).
//
//   node scripts/publish-legal-drafts.mjs terms 2027-01-05
//   node scripts/publish-legal-drafts.mjs coin-packs
//
// The day given here is the only place to set it: it goes on both pages and
// into TERMS_VERSION, which asks every player to agree again.
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DRAFT_MARK, DRAFT_NOTICE } from "./legal-drafts.mjs";

export const DAY_PLACEHOLDER = "{{EFFECTIVE_DAY}}";

/** What goes up together, and when (docs/legal-2-0-changes.md). */
export const WAVES = {
  // With 2.0's server, before the app is built for Apple.
  terms: {
    dated: true,
    pages: [
      { draft: "terms.html", page: "terms.html" },
      { draft: "privacy-2-0.html", page: "privacy.html" },
    ],
  },
  // Right before COIN_PACKS_ENABLED is switched on.
  "coin-packs": {
    dated: false,
    pages: [{ draft: "support-coin-packs.html", page: "support.html" }],
  },
};

/** "2027-01-05" as the pages write it: "January 5, 2027". */
export function dayInWords(day) {
  const date = new Date(`${day}T00:00:00Z`);
  if (
    !/^\d{4}-\d\d-\d\d$/.test(day ?? "") ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== day
  )
    throw new Error(`"${day}" isn't a day like 2027-01-05`);
  return date.toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
}

/** A draft as the page it becomes: without what marks it as a draft. */
export function published(html, day) {
  const page = html
    .replace(` ${DRAFT_MARK}`, "")
    .replace("<title>DRAFT · ", "<title>")
    .replace(/\s*<meta name="robots" content="noindex" \/>/, "")
    .replace(new RegExp(`\\s*${DRAFT_NOTICE.source}`), "");
  return page.includes(DAY_PLACEHOLDER)
    ? page.replaceAll(DAY_PLACEHOLDER, dayInWords(day))
    : page;
}

function publish(name, day) {
  const wave = WAVES[name];
  if (!wave || wave.dated !== !!day)
    throw new Error(
      `Say what goes up: "terms <day>" or "coin-packs" (got "${[name, day].filter(Boolean).join(" ")}")`,
    );
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const client = path.join(root, "apps/client");
  const draftOf = ({ draft }) => path.join(client, "legal-drafts", draft);
  // Everything is read and checked before anything is written.
  const ready = wave.pages.map((p) => ({
    ...p,
    html: published(readFileSync(draftOf(p), "utf8"), day),
  }));
  if (day) {
    const file = path.join(root, "packages/shared/src/terms.ts");
    const code = readFileSync(file, "utf8");
    const setting = /(TERMS_VERSION: string \| null = )(?:null|"([\d-]+)")/;
    const now = setting.exec(code);
    if (!now) throw new Error(`TERMS_VERSION wasn't found in ${file}`);
    if (now[2] >= day)
      throw new Error(`${day} isn't after ${now[2]}, so nobody would be asked`);
    writeFileSync(file, code.replace(setting, `$1"${day}"`));
  }
  for (const p of ready) {
    writeFileSync(path.join(client, "public", p.page), p.html);
    rmSync(draftOf(p));
  }
  // The website's copies.
  execFileSync(
    process.execPath,
    [path.join(root, "apps/site/tools/legal-pages.mjs")],
    { stdio: "inherit" },
  );
  console.log(`${ready.map((p) => p.page).join(", ")} ready to be merged`);
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  publish(...process.argv.slice(2));
