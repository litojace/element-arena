import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  partLayout,
  rigAssets,
  skinSuffix,
  type Part,
} from "../../apps/client/src/animation/assets";
import { bentAside } from "../../apps/client/src/animation/bent-picture";
import type {
  FighterBoxes,
  FighterRow,
} from "../../apps/client/src/animation/fighter-box";
import type { SkinLook } from "../../apps/client/src/creature-design";
import { stageLift } from "../../apps/client/src/fighter-art";
import { STAGE_FLOOR_Y } from "../../apps/client/src/ground";
import {
  roundAll,
  sceneBoxOf,
  type SceneBox,
  type StageBox,
} from "../../apps/client/src/shop-stage/held-box";
import { SIGNATURE_VICTORIES } from "../../apps/client/src/skins/signature/index";
import { posedRig } from "../../tests/helpers/rig-scene";
import type { RigImage } from "../../tests/unit/rig-stage";

/**
 * How much room a fighter takes through its entrance or its victory: the
 * game's own rig plays it, and every part it shows counts where the rig puts
 * it (a crest that flares, arms thrown up), by what the part was measured to
 * draw (animation/rig-bounds.ts). What it throws loose (embers) doesn't.
 */

type PhaserImage = Parameters<typeof bentAside>[0];

/** How long a stage holds the move (s), as shop-preview.ts plays it. */
const PLAYED = 3.5;
const STEP = 1 / 30;
/** The air the measured crops hold round the ink (art units). */
const CROP_MARGIN = 2;
/** When a stage's clock starts the move (ms): at once, and again each time it
 *  plays on. What keeps the clock's time (a hover's bob, 3.3 s long) is
 *  elsewhere each time; these three spread over it evenly. */
const STARTS = [0, 4400, 8800];

export const CHAMPIONS = Object.keys(CHARACTERS) as CharacterId[];
/** What a fighter plays: its own two moves, and one for each victory that
 *  lifts its winner, which takes the place of the champion's own. */
export const FIGHTER_MOVES: readonly string[] = [
  "entrance",
  "victory",
  ...Object.keys(SIGNATURE_VICTORIES).filter(
    (id) => SIGNATURE_VICTORIES[id]!.lift,
  ),
];

/** Every look of a champion that is drawn in its own way, by its key. */
function looksOf(champion: CharacterId) {
  const looks = new Map<string, SkinLook | null>([[champion, null]]);
  for (const { id, champion: of } of CHAMPION_SKINS)
    if (of === champion)
      for (const stage of [1, 2, 3]) {
        const look: SkinLook = { skin: id, stage },
          key = champion + skinSuffix(champion, look);
        if (!looks.has(key)) looks.set(key, look);
      }
  return looks;
}

/** The box round all the rig shows now (rig units). */
function shownBox(
  rig: { root: unknown; images: Map<Part, RigImage> },
  champion: CharacterId,
  look: SkinLook | null,
): StageBox {
  const root = rig.root as RigImage,
    box = { left: -Infinity, right: -Infinity, up: -Infinity, down: -Infinity };
  for (const [part, image] of rig.images) {
    if (!image.visible || image.alpha < 0.05) continue;
    const {
      box: crop,
      originX,
      originY,
    } = partLayout(champion, part, "down", look);
    const [, , w, h] = crop;
    if (w <= 2 * CROP_MARGIN || h <= 2 * CROP_MARGIN) continue;
    const bent = (ay: number) =>
      bentAside(image as unknown as PhaserImage, ay, { height: h, originY });
    for (const ax of [
      CROP_MARGIN - originX * w,
      w * (1 - originX) - CROP_MARGIN,
    ])
      for (const ay of [
        CROP_MARGIN - originY * h,
        h * (1 - originY) - CROP_MARGIN,
      ]) {
        const turned = (x: number, y: number, by: RigImage) => {
          const sx = x * by.scaleX,
            sy = y * by.scaleY,
            c = Math.cos(by.rotation),
            s = Math.sin(by.rotation);
          return [by.x + sx * c - sy * s, by.y + sx * s + sy * c] as const;
        };
        const [x, y] = turned(...turned(ax + bent(ay), ay, image), root);
        box.left = Math.max(box.left, -x);
        box.right = Math.max(box.right, x);
        box.up = Math.max(box.up, -y);
        box.down = Math.max(box.down, y);
      }
  }
  return box;
}

/** One play of `move`, begun at `start` on the stage's clock. */
function played(
  champion: CharacterId,
  look: SkinLook | null,
  move: string,
  start: number,
): SceneBox {
  const { rig } = posedRig(champion, rigAssets(champion, look)),
    y = -stageLift(champion, STAGE_FLOOR_Y) / 2,
    own = move === "entrance" || move === "victory",
    frames: StageBox[] = [];
  for (let t = 0; t < PLAYED; t += STEP) {
    rig.render(
      {
        hp: 100,
        speed: 0,
        angle: Math.PI / 2,
        dash: false,
        jump: false,
        skin: look,
        look: own ? {} : { victory: move },
        ambient: true,
        greet: move === "entrance",
        victory: move !== "entrance",
      },
      0,
      y,
      start + t * 1000,
    );
    frames.push(shownBox(rig as never, champion, look));
  }
  return sceneBoxOf(frames, STEP);
}

function measureFighter(
  champion: CharacterId,
  look: SkinLook | null,
  move: string,
): FighterRow {
  const plays = STARTS.map((start) => played(champion, look, move, start)),
    sides = ({ left, right, up, down }: StageBox) =>
      [left, right, up, down].map(Math.ceil);
  return [
    ...sides(roundAll(plays)),
    ...sides(roundAll(plays.map(({ held }) => held))),
  ] as unknown as FighterRow;
}

/** A champion's rows of the table (animation/fighter-boxes.data.ts): a skin's
 *  only where it isn't the champion's own, to the unit. */
export function fighterRows(champion: CharacterId): FighterBoxes {
  const rows: FighterBoxes = {};
  for (const [key, look] of looksOf(champion))
    for (const move of FIGHTER_MOVES) {
      const row = measureFighter(champion, look, move),
        own = rows[champion]?.[move];
      if (own && row.every((reach, side) => Math.abs(reach - own[side]!) <= 1))
        continue;
      (rows[key] ??= {})[move] = row;
    }
  return rows;
}
export const fighterTable = (): FighterBoxes =>
  Object.assign({}, ...CHAMPIONS.map(fighterRows));
