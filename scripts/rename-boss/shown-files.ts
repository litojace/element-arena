/** The files whose words players read as they stand. */
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

const under = (folder: string, ending: string) =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(ending))
    .map((name) => join(folder, name));

/** The app's words and the website's translations, from the checkout's root. */
export const shownFiles = () => [
  ...under("apps/client/src/i18n/areas", ".ts"),
  ...under("apps/site/i18n", ".json"),
];
