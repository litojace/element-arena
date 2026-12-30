// The game's own skill tiles for the website's champion panel: each move's
// painted picture (docs/skill-tiles.md), copied under img/skills/.
// gen-data.ts writes them; tests/unit/site.test.ts checks they are current.
import { readFileSync } from "node:fs";
import { CHARACTERS } from "../../../packages/shared/src/index";

const PAINTED = new URL(
  "../../client/src/skill-things/painted/",
  import.meta.url,
);
const idByName = new Map(
  Object.values(CHARACTERS).flatMap(({ basic, skills }) =>
    [basic, ...skills].map(({ name, id }) => [name, id] as const),
  ),
);

/** A move's file name: "Spark Dart" -> "spark-dart". */
export const skillSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A move's painted tile (WebP), by its English name. */
export const skillIconFile = (name: string) =>
  readFileSync(new URL(`tile-${idByName.get(name)}.webp`, PAINTED));
