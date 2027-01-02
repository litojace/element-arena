// What the story comic's painted scenery is made from (docs/story-scenery.md,
// "Painted when the game is built"): per place (scenery/paint/sets.ts), its
// painter, what that imports of the scenery, and the den brushes they borrow.
// `paint.spec.ts` writes each place's hash beside its pictures;
// tests/unit/story-scenery.test.ts fails when they have changed since, so the
// comic never ships pictures of an older painting. One place's change asks
// only that place to be painted again. As with the dens, the shared art they
// borrow from elsewhere (hub-art/gfx.ts's rock, the courts' and world-art
// kits, coliseum-parts.ts's crystals) is not in the hash, so a Plaza or court
// change never turns this red: paint again if the scenery should follow one.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SCENERY = "apps/client/src/story/comic/scenery/";
export const SCENERY_DIR = fileURLToPath(
  new URL(`../../${SCENERY}`, import.meta.url),
);
export const PAINTED_DIR = SCENERY_DIR + "painted/";

/** The den brushes the painters use (paint/brush.ts). */
export const DEN_BRUSHES = [
  "apps/client/src/lobby-dens/paint-kit.ts",
  "apps/client/src/lobby-dens/scenery.ts",
  "apps/client/src/lobby-dens/kit.ts",
];

/** Where the world map's lands stand, which the night map follows. */
const WORLD_PLACES = "apps/client/src/story/world/painted/world.json";

/**
 * Every place's id, read off the list (`<id>.ts` and one line in sets.ts).
 * The painters themselves load only in the harness's page: some draw a boss
 * from its shipped design, which Vite builds.
 */
export const placeIds = () =>
  [
    ...readFileSync(`${SCENERY_DIR}paint/sets.ts`, "utf8").matchAll(
      /^import \{ \w+_SET \} from "\.\/([\w-]+)";$/gm,
    ),
  ].map(([, id]) => id);

/** The finished pictures a painter shows small (paint/shipped.ts). */
const shippedIn = (file) =>
  [
    ...readFileSync(`${ROOT}${file}`, "utf8").matchAll(
      /\bshipped\("([\w-]+)"\)/g,
    ),
  ]
    .map(([, name]) => `${SCENERY}painted/${name}.webp`)
    .filter(() => !file.endsWith("/shipped.ts"));

/** The files place `id` is painted from, relative to the repository. */
export const inputFiles = (id) => {
  const painters = paintedFrom(
    [`${SCENERY}paint/${id}.ts`, `${SCENERY}paint/build.ts`],
    { follow: [SCENERY], leaves: [...DEN_BRUSHES, WORLD_PLACES] },
  );
  return [...painters, ...painters.flatMap(shippedIn)];
};
export const inputsHash = (id) => hashOf(inputFiles(id));

/** Where place `id`'s hash is kept. */
export const inputsNote = (id) => `${PAINTED_DIR}${id}.inputs.json`;
