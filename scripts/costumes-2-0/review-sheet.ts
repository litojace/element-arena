// One costume on one sheet, for the yes: the drawing it replaces above the new
// one, front, side and back; beside the champion's Hồn Việt at battle size, so
// that two Legendaries never read as one; and in the game, on a court and in
// the Lobby, from the pictures game/court.spec.ts and game/lobby.spec.ts took.
//   npx tsx scripts/costumes-2-0/review-sheet.ts <out.png> <champion> <pictures folder>
// COLLECTION=<id> as for those, and CHAMPIONS=<id,…> the same list in the same
// order: it says where on the court the champion stands.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";
import { COLLECTION, costumeOf, WORN } from "./champions";

offerWaiting();
const [, , out, name, pictures] = process.argv;
const id = name as CharacterId,
  skin = costumeOf(id),
  /** The costumes every other one is measured against. */
  mark = `${id}-hon-viet`;
const VIEWS = ["down", "left", "up"] as const,
  VIEW = "-14 -26 228 222",
  FIGURE = 600,
  BATTLE = 78,
  SHOT = 560;

const views = (worn: string, px: number) =>
  VIEWS.map(
    (dir) =>
      `<figure style="width:${px}px">${picture(id, POLISHED[id]!, {
        dir,
        look: { skin: worn, stage: 1 },
        viewBox: VIEW,
      })}</figure>`,
  ).join("");
const before = () => {
  previewUntailored(skin, true);
  const row = views(skin, FIGURE);
  previewUntailored(skin, false);
  return row;
};
const beside = () =>
  `<h2>At battle size${skin === mark ? "" : ", and below it Hồn Việt"}</h2><div class="row">${views(skin, BATTLE)}</div>` +
  (skin === mark ? "" : `<div class="row">${views(mark, BATTLE)}</div>`);

/** A square cut out of a game picture, enlarged. */
const cut = (file: string, x: number, y: number, wide: number, all: number) => {
  const path = join(pictures!, file);
  if (!existsSync(path))
    throw new Error(
      `review-sheet: ${path} is missing; take the pictures first`,
    );
  const zoom = SHOT / wide;
  return `<i style="background:url(data:image/png;base64,${readFileSync(path).toString("base64")}) ${-x * zoom}px ${-y * zoom}px / ${all * zoom}px"></i>`;
};
/** On the court the costumes stand in a row, right of the player's own. */
const COURT = { x: 893, y: 378, apart: 108, wide: 104 },
  LOBBY = { x: 530, y: 130, wide: 640 },
  /** The game's pictures are taken at a phone's width, two pixels to one. */
  PHONE = 1688;
const inGame = () => {
  const place = WORN.skins.indexOf(skin);
  if (place < 0) throw new Error(`review-sheet: ${id} is not in CHAMPIONS`);
  return `<h2>On a court (enlarged); in the Lobby</h2><div class="row">${cut(
    "lantern-yard-pick-high-front.png",
    COURT.x + place * COURT.apart,
    COURT.y,
    COURT.wide,
    PHONE,
  )}${cut(`lobby-${skin}-pick.png`, LOBBY.x, LOBBY.y, LOBBY.wide, PHONE)}</div>`;
};
await saveSheet(
  out!,
  `<h2>${id}, ${COLLECTION}: before</h2><div class="row">${before()}</div>` +
    `<h2>New</h2><div class="row">${views(skin, FIGURE)}</div>` +
    beside() +
    (pictures ? inGame() : ""),
  `main{padding:10px}h2{margin:4px 0;text-transform:capitalize}i{width:${SHOT}px;height:${SHOT}px}`,
);
