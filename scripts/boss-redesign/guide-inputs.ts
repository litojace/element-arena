// The briefing's pictures of the redesigned bosses, and what each is drawn
// from. guides.ts notes a hash of the sources beside the pictures;
// tests/unit/boss-guides.test.ts fails when they have changed since.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  PAINTED,
  SHIPPED,
  inputsHash,
  type ShippedPage,
} from "./picture-inputs";

const CLIENT = fileURLToPath(
  new URL("../../apps/client/src/", import.meta.url),
);
export const GUIDE_FOLDER = `${PAINTED}guide/`;
/** The shapes that stand in for a boss whose picture is missing in a fight. */
export const OUTLINE_FOLDER = `${PAINTED}outline/`;
export const GUIDE_NOTED = `${GUIDE_FOLDER}inputs/`;

/** One boss in one design: "grumblecrag-crowned". */
export interface Guide {
  guide: string;
  boss: ShippedPage["boss"];
  design: string;
}
/** Every boss that ships a page has a guide. */
export const GUIDES: Guide[] = [
  ...new Map(
    SHIPPED.map(({ boss, design }) => {
      const guide = `${boss}-${design}`;
      return [guide, { guide, boss, design }] as const;
    }),
  ).values(),
];
/** The files that place a boss's pieces: its pose, and its rig. */
const PLACED: Record<ShippedPage["boss"], string> = {
  grumblecrag: "boss-cragmuff",
  tidewyrm: "boss-tidelotl",
  gloomshade: "boss-inkpurr",
  somnara: "boss-snoozaku",
  prismatail: "boss-prismell",
  emberwing: "boss-lumiwick",
  "storm-twins": "boss-vector-twins",
};

const page = (file: string) =>
  fileURLToPath(new URL(`./page/${file}`, import.meta.url));

/** One hash over what a boss's posed pictures are drawn from: its page, its rig, and these scripts. */
export function posedHash({ boss, design }: Guide, scripts: string[]) {
  const hash = createHash("sha256"),
    shipped = SHIPPED.find((s) => s.boss === boss && s.design === design)!;
  hash.update(inputsHash(shipped));
  for (const file of [
    `${CLIENT}${PLACED[boss]}.ts`,
    `${CLIENT}${PLACED[boss]}-rig.ts`,
    page("posed-boss.ts"),
    ...scripts.map(page),
  ])
    hash.update(readFileSync(file, "utf8").replace(/\r\n/g, "\n") + "\0");
  return hash.digest("hex");
}
export const guideHash = (it: Guide) => posedHash(it, ["guide.ts", "trace.ts"]);
/** A guide's sources as they were when it was drawn. */
export const notedGuideHash = ({ guide }: Guide) =>
  readFileSync(`${GUIDE_NOTED}${guide}.txt`, "utf8").trim();
