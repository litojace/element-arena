// Which pages ship as pictures, and what each is painted from.
// pictures.ts notes a hash of the inputs beside the pictures;
// tests/unit/boss-pictures.test.ts fails when they have changed since.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SOURCE = fileURLToPath(
  new URL("../../apps/client/src/boss-redesign/", import.meta.url),
);
export const PAINTED = `${SOURCE}painted/`;

/** A shipped page, the boss and design it is of, and the folder that draws it. */
export interface ShippedPage {
  page: string;
  boss:
    | "grumblecrag"
    | "tidewyrm"
    | "gloomshade"
    | "somnara"
    | "prismatail"
    | "emberwing"
    | "storm-twins";
  design: string;
  look?: "raid" | "ascendant" | "story";
  folder:
    | "cragmuff"
    | "cragmuff-crowned"
    | "tidelotl"
    | "tidelotl-castle"
    | "inkpurr"
    | "inkpurr-pot"
    | "snoozaku"
    | "snoozaku-moon"
    | "prismell"
    | "prismell-disco"
    | "lumiwick"
    | "lumiwick-balloon"
    | "twins"
    | "twins-plug"
    | "twins-umbrella";
  /** Files outside its folder that draw some of it, from the client's src/. */
  also?: readonly string[];
}
/** What the crowned ram takes from the bosses' shared solids and from his own rig's folder. */
const CROWNED_TAKES = [
  ...["field", "marks", "materials", "scene", "shapes"].map(
    (file) => `boss-redesign/sculpt/${file}.ts`,
  ),
  ...["face", "palette", "rear"].map(
    (file) => `boss-redesign/cragmuff/${file}.ts`,
  ),
];
export const SHIPPED: ShippedPage[] = [
  {
    page: "cragmuff-crowned-raid",
    boss: "grumblecrag",
    design: "crowned",
    look: "raid",
    folder: "cragmuff-crowned",
    also: CROWNED_TAKES,
  },
  {
    page: "cragmuff-crowned-ascendant",
    boss: "grumblecrag",
    design: "crowned",
    look: "ascendant",
    folder: "cragmuff-crowned",
    also: CROWNED_TAKES,
  },
  {
    page: "cragmuff-crowned-story",
    boss: "grumblecrag",
    design: "crowned",
    look: "story",
    folder: "cragmuff-crowned",
    also: [
      ...CROWNED_TAKES,
      "boss-redesign/cragmuff/story-face.ts",
      "art/story-faces.ts",
      "art/story-mouth.ts",
    ],
  },
  {
    page: "tidelotl-a-raid",
    boss: "tidewyrm",
    design: "a",
    look: "raid",
    folder: "tidelotl",
  },
  {
    page: "tidelotl-a-ascendant",
    boss: "tidewyrm",
    design: "a",
    look: "ascendant",
    folder: "tidelotl",
  },
  ...(["raid", "ascendant"] as const).map((look): ShippedPage => ({
    page: `tidelotl-castle-${look}`,
    boss: "tidewyrm",
    design: "castle",
    look,
    folder: "tidelotl-castle",
    // Its solids, and the water it shares with the axolotl.
    also: [
      ...["field", "light", "march", "placed", "scene"].map(
        (file) => `boss-redesign/solids/${file}.ts`,
      ),
      ...["drop", "palette", "water"].map(
        (file) => `boss-redesign/tidelotl/${file}.ts`,
      ),
      "boss-tidelotl-paint.ts",
    ],
  })),
  {
    page: "inkpurr-a",
    boss: "gloomshade",
    design: "a",
    folder: "inkpurr",
  },
  {
    page: "inkpurr-pot",
    boss: "gloomshade",
    design: "pot",
    folder: "inkpurr-pot",
    // The solids it is marched from, and the drops, the boiling ink and the
    // measures it shares with today's.
    also: [
      "solids/field",
      "solids/light",
      "solids/march",
      ...[
        "boil",
        "drops",
        "ear",
        "face",
        "gilt",
        "glow",
        "liquid",
        "palette",
      ].map((file) => `inkpurr/${file}`),
    ].map((file) => `boss-redesign/${file}.ts`),
  },
  {
    page: "snoozaku-a",
    boss: "somnara",
    design: "a",
    folder: "snoozaku",
  },
  {
    page: "snoozaku-moon",
    boss: "somnara",
    design: "moon",
    folder: "snoozaku-moon",
    also: [
      ...[
        "field",
        "marks",
        "materials",
        "on-face",
        "piece",
        "scene",
        "shapes",
      ].map((file) => `sculpt/${file}`),
      "cragmuff-crowned/place",
    ].map((file) => `boss-redesign/${file}.ts`),
  },
  {
    page: "prismell-a",
    boss: "prismatail",
    design: "a",
    folder: "prismell",
  },
  {
    page: "prismell-disco",
    boss: "prismatail",
    design: "disco",
    folder: "prismell-disco",
    // The solids it is marched from, and the joints it shares with today's.
    also: [
      "solids/field",
      "solids/light",
      "solids/march",
      "prismell/shape",
    ].map((file) => `boss-redesign/${file}.ts`),
  },
  {
    page: "lumiwick-a",
    boss: "emberwing",
    design: "a",
    folder: "lumiwick",
  },
  {
    page: "lumiwick-balloon",
    boss: "emberwing",
    design: "balloon",
    folder: "lumiwick-balloon",
    also: [
      ...["face", "field", "light", "march"].map(
        (file) => `boss-redesign/own-kit/${file}.ts`,
      ),
      // The measures and the glows it shares with today's.
      "boss-redesign/lumiwick/skeleton.ts",
      "boss-redesign/lumiwick/temper.ts",
      "boss-lumiwick-paint.ts",
      "boss-lumiwick-shape.ts",
    ],
  },
  {
    page: "twins-a",
    boss: "storm-twins",
    design: "a",
    folder: "twins",
  },
  {
    page: "twins-plug",
    boss: "storm-twins",
    design: "plug",
    folder: "twins-plug",
    // The bolts, their colors and version 1's glow it shares with the last pair.
    also: ["bolt", "palette", "pieces", "veins"].map(
      (file) => `boss-redesign/twins/${file}.ts`,
    ),
  },
  {
    page: "twins-umbrella",
    boss: "storm-twins",
    design: "umbrella",
    folder: "twins-umbrella",
    // The bosses' shared solids, the bolts and version 1's glow.
    also: [
      ...["field", "marks", "materials", "scene", "shapes"].map(
        (file) => `boss-redesign/sculpt/${file}.ts`,
      ),
      ...["bolt", "palette", "pieces", "veins"].map(
        (file) => `boss-redesign/twins/${file}.ts`,
      ),
      "boss-redesign/cragmuff-crowned/laid-over.ts",
    ],
  },
];

/** One hash over every file that draws a page. */
export function inputsHash({ folder, also = [] }: ShippedPage) {
  const hash = createHash("sha256");
  const add = (name: string, path: string) => {
    hash.update(`${name}\0`);
    hash.update(readFileSync(path, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\0");
  };
  for (const dir of ["kit", folder])
    for (const file of readdirSync(SOURCE + dir).sort())
      add(`${dir}/${file}`, `${SOURCE}${dir}/${file}`);
  for (const file of also) add(file, `${SOURCE}../${file}`);
  return hash.digest("hex");
}
/** Each page's inputs as they were when it was painted. */
export const NOTED = `${PAINTED}inputs/`;
export const notedHash = ({ page }: ShippedPage) =>
  readFileSync(`${NOTED}${page}.txt`, "utf8").trim();
