/**
 * The story's faces, close up: a row a champion (or look), today's faces it
 * is compared with first, then each story face, from the front and the side.
 *
 *   npx tsx scripts/story-faces/faces-sheet.ts <out.png> <look,look…> \
 *     [zoom=1.7] [views=down,left] [faces=normal,sad,worried@left…]
 *
 * A look is a champion ("terradon") or a skin with its stage
 * ("voltkit-stormcrown:1").
 */
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import {
  CHAMPION_MOODS,
  STORY_MOODS,
  type Gaze,
} from "../../apps/client/src/art/story-faces";
import type { AnyMood } from "../../apps/client/src/creature-design";
import type { Facing } from "../../apps/client/src/animation/controller";
import "../../apps/client/src/skins/tailored/index";
import { picture, saveSheet } from "../champion-redesign/sheet";

const [out, wanted, zoom = "1.7", views = "down,left", faces] =
  process.argv.slice(2);
if (!out || !wanted) throw new Error("faces-sheet: <out.png> <look,look…>");

const FACES = faces?.split(",") ?? [
  "normal",
  "happy",
  ...STORY_MOODS,
  ...CHAMPION_MOODS,
];
/** The head and shoulders, in art units. */
const HEAD = { x: 34, y: 34, w: 132, h: 100 };

const cell = (name: string, dir: Facing, face: string) => {
  const [skin, stage] = name.split(":"),
    id = skin!.split("-")[0] as CharacterId,
    [mood, gaze] = face.split("@") as [AnyMood, Gaze | undefined];
  const svg = picture(id, POLISHED[id]!, {
    dir,
    mood,
    gaze,
    look: skin === id ? null : { skin: skin!, stage: Number(stage ?? 1) },
    viewBox: `${HEAD.x} ${HEAD.y} ${HEAD.w} ${HEAD.h}`,
    shadow: false,
  });
  const width = HEAD.w * Number(zoom),
    height = HEAD.h * Number(zoom);
  const sized = svg.replace(
    /<svg([^>]*)>/,
    (_, attrs: string) =>
      `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, "")} width="${width}" height="${height}">`,
  );
  return `<figure>${sized}<figcaption>${face}</figcaption></figure>`;
};

await saveSheet(
  out,
  wanted
    .split(",")
    .flatMap((name) =>
      (views.split(",") as Facing[]).map(
        (dir) =>
          `<div class="row">${FACES.map((f) => cell(name, dir, f)).join("")}</div>`,
      ),
    )
    .join(""),
  "main{padding:8px}.row{gap:4px;margin-bottom:4px}figcaption{font-size:12px;left:4px;bottom:2px}",
);
