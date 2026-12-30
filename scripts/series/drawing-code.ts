/**
 * The files a film's page draws from: all that it imports, near or far, and
 * what the page around it brings. A tool, a check or a test beside them is not
 * among them, so that mending one never makes a filmed frame old
 * (frame-stamps.ts).
 */
import { join } from "node:path";
import { buildSync } from "esbuild";

/** What the page is given and doesn't import. */
const AROUND = [
  ...["scripts/series/open-film.ts", "scripts/series/page.ts"],
  "apps/client/public/assets/fonts",
];
const PICTURES = [".png", ".webp", ".jpg", ".svg", ".woff2", ".css"];

/** From `root`, for the page whose module is `entry`. */
export function drawingCode(root: string, entry: string): readonly string[] {
  const { metafile } = buildSync({
    ...{ absWorkingDir: root, entryPoints: [entry], outdir: "unwritten" },
    ...{ bundle: true, write: false, metafile: true, format: "esm" },
    loader: Object.fromEntries(PICTURES.map((it) => [it, "file" as const])),
    // (Its own, not that of the checkout whose node_modules it borrows.)
    alias: { "@arena/shared": join(root, "packages/shared/src/index.ts") },
    logLevel: "error",
  });
  // ("a.webp?url" is the file a.webp.)
  const imported = Object.keys(metafile.inputs)
    .filter((path) => !path.includes("node_modules/"))
    .map((path) => path.split("?")[0]);
  return [...new Set([...imported, ...AROUND])].sort();
}
