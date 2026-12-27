import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import {
  BACK_WEAPON_LAYER,
  laidAlong,
  wornWeapon,
} from "../champion-redesign/back-weapon";
import { redesignOf } from "../champion-redesign/registry";
import { DESIGNS, slungProp, type Design, type Kit } from "./modern-designs";
import type { ModernTheme } from "./modern-fashion";
import { poleLoop } from "./pole-loop";

/**
 * Legendary detailing: each Legendary skin's own headwear and signature
 * prop, worked up past its Epic-level drawing (a plume and filigree on a
 * captain's hat, an engraved bezel on its compass, a jewel in a crown...).
 * Each collection keeps its details in its own file (legend-details-*.ts),
 * a design per champion drawn after the costume's own, on the same parts.
 */
export type Details = Partial<Record<CharacterId, Design>>;
/** Draws each champion's extra pieces after its design in a collection
 * (Legendary details here; Epic signature props in epic-props.ts). */
export function addDetails(theme: ModernTheme, table: Details) {
  const designs = (DESIGNS[theme] ??= {});
  for (const [id, extra] of Object.entries(table) as [CharacterId, Design][]) {
    const own = designs[id];
    designs[id] = (k) => {
      own?.(k);
      extra(k);
    };
  }
}
export const legendDetails = addDetails;

/**
 * Where Astrabun's mallet head sits on its arm part in each view (measured
 * from the art, final units; the left view mirrors the right). The mallet
 * stands upright there, its handle running down from the head; the rig
 * turns the whole arm as it swings, so a piece drawn here swings with it.
 * The head is about 38 wide and 32 tall, so a replacement covers that box.
 */
export function malletHead(k: { back: boolean; side: number }) {
  const own = redesignOf("astrabun")?.propHead;
  const spot =
    own?.[k.back ? "up" : k.side ? "left" : "down"] ??
    (k.back ? [143, 99] : k.side ? [146, 106] : [150.7, 101.5]);
  return { x: k.side > 0 ? 200 - spot[0] : spot[0], y: spot[1] };
}

/**
 * A piece held the way Astrabun holds its mallet, drawn in the mallet's own
 * frame so it follows the paw in every view: `draw(x)` draws it upright with
 * its foot in the paw at (x, 155) and its top near y 74 (the mallet's
 * handle runs from (x, 155) to (x + 6, 96), its head round (x + 7, 90)).
 * Front x is 151 and behind it is 140; in profile the mallet leans over the
 * shoulder (turned 35 degrees round the paw), and the right-facing view is
 * the left one mirrored. Take the mallet off with SkinArt.heldOff.
 */
export function inMalletFrame(
  k: { back: boolean; side: number },
  draw: (x: number) => string,
) {
  const own = redesignOf("astrabun");
  if (own?.propHead && own.propFoot) {
    const view = k.back ? "up" : k.side ? "left" : "down";
    const held = malletLine(own.propFoot[view], own.propHead[view], draw);
    return k.side > 0
      ? `<g transform="matrix(-1 0 0 1 200 0)">${held}</g>`
      : held;
  }
  if (k.back) return draw(140);
  if (!k.side) return draw(151);
  const lean = `<g transform="rotate(35 112 154)">${draw(112)}</g>`;
  return k.side > 0
    ? `<g transform="matrix(-1 0 0 1 200 0)">${lean}</g>`
    : lean;
}

/** Its foot and the middle of its head, as `draw(151)` stands upright. */
const UPRIGHT = { foot: [151, 155], head: [158, 90] } as const;
/** What `draw` holds, turned and sized to run from a new foot to a new head. */
function malletLine(
  foot: readonly [number, number],
  head: readonly [number, number],
  draw: (x: number) => string,
) {
  const line = (a: readonly number[], b: readonly number[]) => ({
    turn: (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI,
    length: Math.hypot(b[0] - a[0], b[1] - a[1]),
  });
  const was = line(UPRIGHT.foot, UPRIGHT.head),
    now = line(foot, head);
  const turn = (now.turn - was.turn).toFixed(1),
    size = (now.length / was.length).toFixed(3);
  return `<g transform="translate(${foot.join(" ")}) rotate(${turn}) scale(${size}) translate(-151 -155)">${draw(151)}</g>`;
}
/** That piece on Astrabun's arm; in a redesigned paw, the fingers over it. */
export const putInMalletPaw = (
  k: Pick<Kit, "back" | "side" | "put">,
  draw: (x: number) => string,
) => k.put("armR", inMalletFrame(k, draw), !!redesignOf("astrabun"));

/**
 * Where Duskveil's lantern hangs from its crook on the tail part (final
 * units; the tail is turned round in the right-facing view). Its glow stays
 * there when a skin takes the lantern's body off (SkinArt.heldOff).
 */
export function lanternSpot(k: { side: number }) {
  return { x: k.side > 0 ? 31.5 : 168.5, y: 126 };
}
const viewOf = (k: { back: boolean; side: number }): Facing =>
  k.back ? "up" : k.side < 0 ? "left" : k.side > 0 ? "right" : "down";
/**
 * Today's Tidefin's fin-blade, held point-up in the right hand: its hilt and
 * tip on the arm part (front, and profile drawn for the left-facing view and
 * mirrored for the right). From behind: `bladeUnseen`.
 */
export function bladeLine(k: { back: boolean; side: number }) {
  const m = (x: number) => (k.side < 0 ? x : 200 - x);
  return k.side
    ? { hx: m(93), hy: 152, tx: m(101), ty: 106 }
    : { hx: 134, hy: 153, tx: 151, ty: 92 };
}
/**
 * A sword in the fin-blade's place: along that line in the paw, or on the back
 * of a redesigned Tidefin, which wears it there. There the guard sits further
 * up, and the grip runs on to `butt`, long enough for a fist to close round.
 */
export function swordInHand(k: Pick<Kit, "back" | "side" | "put">) {
  const worn = wornWeapon("tidefin", viewOf(k));
  const { hx, hy, tx, ty } = bladeLine(worn ? { back: false, side: 0 } : k);
  const long = Math.hypot(tx - hx, ty - hy),
    ux = (tx - hx) / long,
    uy = (ty - hy) / long,
    up = worn ? 3 : 0;
  return {
    /** In the paw, or along its back where it wears its blade. */
    put: (sword: string) =>
      worn
        ? k.put(
            BACK_WEAPON_LAYER,
            laidAlong(
              sword,
              { grip: [hx - ux * 6, hy - uy * 6], tip: [tx, ty] },
              worn,
            ),
          )
        : k.put("armR", sword),
    len: long - up,
    /** How far below its hilt a sword's grip ends, `today` on today's body. */
    butt: (today: number) => (worn ? today - 9 : today),
    /** A point along the blade (t from the hilt) and across it (w). */
    P: (t: number, w = 0) =>
      `${(hx + ux * (t + up) - uy * w).toFixed(1)} ${(hy + uy * (t + up) + ux * w).toFixed(1)}`,
  };
}
/**
 * What a skin puts where the fin-blade was is not seen from behind today; on a
 * redesigned Tidefin's back it is.
 */
export const bladeUnseen = (k: { back: boolean }) =>
  k.back && !wornWeapon("tidefin", "up");
/**
 * Where Hoa Đăng's lotus lamp opens, and on which part: the fin-blade's tip in
 * each view (measured; not seen from behind).
 */
export function lotusSpot(k: { back: boolean; side: number }) {
  // Worn on the back, the blade hangs down: the lamp sits on its hilt.
  const worn = wornWeapon("tidefin", viewOf(k));
  if (worn) {
    const { grip, tip } = worn,
      out = Math.sign(grip[0] - tip[0]) * 9;
    return { x: grip[0] + out, y: grip[1] - 3, part: BACK_WEAPON_LAYER };
  }
  const x = !k.side ? 150 : k.side < 0 ? 116 : 84;
  return { x, y: k.side ? 130 : 128, part: "armR" } as const;
}
/**
 * Tidefin's right paw in the finished picture (the arm part's lowest shape,
 * measured from the art), and where a stick held in it ends: below the chin
 * and the gills, clear of the head (owner, 15 Dec). From behind the arm
 * part is drawn mirrored, so there its own units are 200 - x.
 */
const TIDEFIN_HELD = {
  // Out to the side.
  down: { paw: [127, 154], top: [163, 121] },
  // Leaning back toward the tail, past the body's back line.
  right: { paw: [91, 155], top: [62, 130] },
  left: { paw: [109, 155], top: [138, 130] },
  // On the picture's left, past the body's outline, under the gills.
  up: { paw: [76, 155], top: [46, 110] },
} as const;
type StickDraw = (d: string) => string;
type HeadDraw = (x: number, y: number, turn: number) => string;
/** Where the loop holds it, from its grip toward its head: past the tail. */
const LOOP_AT = -0.45;
/**
 * Something on a pole that a redesigned Tidefin wears slung on its back, its
 * head up beside the tail; whether it does (today's has it elsewhere). `item`,
 * `loop` and `stick` as for `poleInHand`.
 */
export function poleOnBack(
  k: Kit,
  name: string,
  item: HeadDraw,
  loop: string,
  stick: StickDraw,
) {
  const slung = wornWeapon("tidefin", viewOf(k), "pole");
  if (!slung) return false;
  const {
    grip: [gx, gy],
    tip: [x, y],
  } = slung;
  // It runs on past the grip as far again, down behind the other hip.
  const turn = (Math.atan2(y - gy, x - gx) * 180) / Math.PI - 90;
  const run = `M${2 * gx - x} ${2 * gy - y}L${x} ${y}`;
  // The loop shows from behind: the body covers it in the other views.
  const held: readonly [number, number] = [
    gx + (x - gx) * LOOP_AT,
    gy + (y - gy) * LOOP_AT,
  ];
  k.put(
    BACK_WEAPON_LAYER,
    k.line(run, k.ink, 4) +
      stick(run) +
      (k.back ? poleLoop(k, held, turn, loop) : "") +
      slungProp(name, item(x, y, turn)),
  );
  return true;
}
/**
 * Something on a short stick in Tidefin's right paw, where its fin-blade is
 * (take the blade off with SkinArt.heldOff): its gills reach the picture's
 * edges from the front, so a pole slung behind its shoulders (modern-designs
 * onPole) is hidden there (owner, 15 Dec). The stick comes out of the paw
 * (TIDEFIN_HELD): drawn under the arm, so the paw closes over it, its butt
 * showing just below the fist, and `item(x, y)` at its top as onPole draws
 * it, on the arm part, so it moves with the paw. The group carries
 * `data-grip`, the grip in its own units, which
 * tests/visual/prop-visibility.spec.ts checks lies inside the paw. A redesigned
 * Tidefin wears it on its back (`poleOnBack`).
 */
export function poleInHand(
  k: Kit,
  name: string,
  /** `turn`: the way the stick points, in degrees from straight down. */
  item: HeadDraw,
  /** The costume's cloth, for the loop that holds it on a back. */
  loop: string,
  /** The stick's own drawing along `d` (a wooden stick by default). */
  stick: StickDraw = (d) => k.line(d, "#7a5a3a", 2.2),
) {
  if (poleOnBack(k, name, item, loop, stick)) return;
  const own = (x: number) => (k.back ? 200 - x : x);
  const { paw, top } = TIDEFIN_HELD[viewOf(k)];
  const [gx, gy, x, y] = [own(paw[0]), paw[1], own(top[0]), top[1]];
  // The stick runs on through the fist a little, so its butt shows below.
  const len = Math.hypot(gx - x, gy - y);
  const bx = +(gx + ((gx - x) / len) * 8).toFixed(1),
    by = +(gy + ((gy - y) / len) * 8).toFixed(1);
  k.put(
    "armR",
    `<g data-grip="${gx} ${gy}">` +
      stick(`M${bx} ${by}L${x} ${y + 6}`) +
      "</g>",
    true,
  );
  const turn = (Math.atan2(y - gy, x - gx) * 180) / Math.PI - 90;
  k.put("armR", slungProp(name, item(x, y, turn)));
}
