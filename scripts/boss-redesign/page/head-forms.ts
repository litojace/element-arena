// In the harness page: what Blender needs to measure a boss's face
// (face-blender/README.md). Its head as the solid the game sculpts it from, its
// approved front face as decals to lay on that solid, and the faces as they are
// drawn in every view, all in the head's own units.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import type { Vec } from "../../../apps/client/src/boss-redesign/kit/view";
import * as Ram from "../../../apps/client/src/boss-redesign/cragmuff-crowned/features";
import * as RamMoods from "../../../apps/client/src/boss-redesign/cragmuff-crowned/moods";
import { RAID as WOOL } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { skull } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/ram";
import * as Ink from "../../../apps/client/src/boss-redesign/inkpurr-pot/eyes";
import { paintMuzzle } from "../../../apps/client/src/boss-redesign/inkpurr-pot/muzzle";
import { TRUNK } from "../../../apps/client/src/boss-redesign/inkpurr-pot/solids";
import * as Lantern from "../../../apps/client/src/boss-redesign/lumiwick-balloon/eyes";
import { paintMouth as lanternMouth } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/mouth";
import {
  balloonIn,
  SLID as balloonSlid,
} from "../../../apps/client/src/boss-redesign/lumiwick-balloon/shape";
import { eyeIn } from "../../../apps/client/src/boss-redesign/prismell-disco/build";
import { paintEye as snailEye } from "../../../apps/client/src/boss-redesign/prismell-disco/eyes";
import { paintMouth as snailMouth } from "../../../apps/client/src/boss-redesign/prismell-disco/mouth";
import {
  paintShades,
  shadesAt,
} from "../../../apps/client/src/boss-redesign/prismell-disco/shades";
import * as Snail from "../../../apps/client/src/boss-redesign/prismell-disco/solids";
import { crescent } from "../../../apps/client/src/boss-redesign/snoozaku-moon/crescent";
import * as Moon from "../../../apps/client/src/boss-redesign/snoozaku-moon/features";
import * as MoonMoods from "../../../apps/client/src/boss-redesign/snoozaku-moon/moods";
import { RAID as MOONSTUFF } from "../../../apps/client/src/boss-redesign/snoozaku-moon/palette";
import {
  BODY as CRAB_BODY,
  EYE as CRAB_EYE,
  EYEBALL as CRAB_BALL,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/crab";
import * as Crab from "../../../apps/client/src/boss-redesign/tidelotl-castle/face";
import { LAGOON } from "../../../apps/client/src/boss-redesign/tidelotl-castle/palette";
import { FACED } from "../../../apps/client/src/boss-redesign/tidelotl-castle/shape";
import { ball } from "../../../apps/client/src/boss-redesign/solids/field";
import {
  faceAt,
  SLID,
  frontFit,
} from "../../../apps/client/src/boss-redesign/twins-umbrella/eyes";
import * as Twin from "../../../apps/client/src/boss-redesign/twins-umbrella/face";
import {
  CANOPIES,
  clothField,
  SIZE as TWIN_SIZE,
} from "../../../apps/client/src/boss-redesign/twins-umbrella/shape";

type Field = (x: number, y: number, z: number) => number;
type Box = [left: number, top: number, right: number, bottom: number];
/** How a view turns a head, in degrees, in this order: bowed to us, turned, and then looked down on. */
export interface Turned {
  bow: number;
  yaw: number;
  tilt: number;
  /** How far the face slides round its body, back toward us. */
  slid?: number;
}
interface HeadForm {
  field: Field;
  /** The head's corner and how far it reaches from there. */
  from: Vec;
  size: Vec;
  views: Turned[];
  /** How far ahead the upright line lies that its face slides round. */
  axis?: number;
  /** Each eye is on a ball of its own, this far to either side and ahead: above
   *  this height a face slides round those instead. */
  balls?: { apart: number; ahead: number; above: number };
  /** What is on it, in a view's own units on screen. */
  eyes(ctx: Ctx, view: number): void;
  mouth(ctx: Ctx, view: number): void;
  /** Worn in front of it, this far ahead (glasses): flat, never on the skin. */
  worn?: { ahead: number; paint(ctx: Ctx, view: number): void };
  /** What of the screen its pictures show. */
  box: Box;
}
const PITCH = 14;
/** Bowed by the camera's tilt and then turned level (kit/view.ts, headViews). */
const bowed = (yaws: number[]): Turned[] =>
  yaws.map((yaw) => ({ bow: PITCH, yaw, tilt: 0 }));
const level = (yaws: number[]): Turned[] =>
  yaws.map((yaw) => ({ bow: 0, yaw, tilt: 0 }));
const tilted = (yaws: number[]): Turned[] =>
  yaws.map((yaw) => ({ bow: 0, yaw, tilt: PITCH }));
/** The body as the camera sees it, its face slid round it. */
const slidRound = (turns: [yaw: number, slid?: number][]): Turned[] =>
  turns.map(([yaw, slid = 0]) => ({
    bow: 0,
    yaw,
    tilt: PITCH,
    slid,
  }));
/** The same, its face slid round it. */
const slidBy = (turns: Turned[], slid: number[]): Turned[] =>
  turns.map((turn, v) => ({ ...turn, slid: slid[v] }));
/** Held up in profile, as `headViews(…, "up")` does. */
const heldUp = (yaws: number[]): Turned[] => [
  ...bowed(yaws.slice(0, 2)),
  ...tilted(yaws.slice(2)),
];
const at = (ctx: Ctx, x: number, y: number, k: number, paint: () => void) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  paint();
  ctx.restore();
};
const umbrella = (pre: "fz" | "ck"): HeadForm => {
  const on = (
    ctx: Ctx,
    view: number,
    part: "eyes" | "mouth",
    paint: () => void,
  ) => {
    const y = Twin.PLANS[pre].own[part];
    const spot = faceAt(pre, view, y);
    at(ctx, spot.x, spot.y, 1 / TWIN_SIZE, paint);
  };
  return {
    field: clothField(CANOPIES[pre].own),
    from: { x: -96, y: 50, z: -96 },
    size: { x: 192, y: 172, z: 192 },
    views: slidRound([0, 31, 45].map((yaw, v) => [yaw, SLID[pre][v]])),
    eyes: (ctx, v) =>
      on(ctx, v, "eyes", () => {
        // From the front the rig narrows them to fit the cloth.
        if (!v) ctx.scale(frontFit(pre, Twin.PLANS[pre].own.eyes), 1);
        Twin.paintEyes(ctx, pre, v, "idle");
      }),
    mouth: (ctx, v) =>
      on(ctx, v, "mouth", () => Twin.paintMouth(ctx, pre, v, "open")),
    box: [-100, -215, 100, -45],
  };
};
const snail: Field = (x, y, z) =>
  Math.min(
    Snail.HEAD(x, y, z),
    Snail.stalkOf(1)(x, y, z),
    Snail.stalkOf(-1)(x, y, z),
  );
const crabEye: Field = (x, y, z) =>
  ball(CRAB_EYE, CRAB_BALL)(Math.abs(x), y, z);

export const HEAD_FORMS: Record<string, HeadForm> = {
  somnara: {
    field: crescent,
    from: { x: -124, y: 10, z: -66 },
    size: { x: 248, y: 236, z: 132 },
    views: tilted([0, 36, 64]),
    eyes: (ctx, v) => Moon.paintEyes(ctx, v, MoonMoods.EYES.awake, MOONSTUFF),
    mouth: (ctx, v) =>
      Moon.paintMouth(ctx, v, MoonMoods.MOUTHS.smile, MOONSTUFF),
    box: [-128, -200, 128, -4],
  },
  grumblecrag: {
    field: skull(WOOL).field,
    from: { x: -62, y: -56, z: -62 },
    size: { x: 124, y: 124, z: 130 },
    views: heldUp([0, 33, 70]),
    eyes: (ctx, v) => Ram.paintEyes(ctx, v, RamMoods.EYES.idle, WOOL),
    mouth(ctx, v) {
      Ram.paintNose(ctx, v, WOOL);
      Ram.paintMouth(ctx, v, RamMoods.MOUTHS.flat, WOOL);
    },
    box: [-70, -60, 70, 60],
  },
  gloomshade: {
    field: TRUNK,
    from: { x: -102, y: 92, z: -66 },
    size: { x: 204, y: 124, z: 146 },
    // Its body turns all the way, its face not quite.
    views: slidRound([0, 45, 90].map((yaw, v) => [yaw, Ink.INK_SLID[v]])),
    axis: 12,
    eyes: (ctx, v) => Ink.paintEyes(ctx, v, "idle"),
    mouth: (ctx, v) => paintMuzzle(ctx, v, "grin"),
    box: [-104, -215, 104, -70],
  },
  prismatail: {
    field: snail,
    from: { x: -58, y: -40, z: -46 },
    size: { x: 116, y: 204, z: 92 },
    views: slidBy(heldUp([0, 34, 74]), Snail.SLID),
    balls: { apart: Snail.EYE.x, ahead: Snail.EYE.z, above: 100 },
    eyes(ctx, v) {
      for (const side of Snail.SIDES) {
        const { x, y } = eyeIn(v, side);
        at(ctx, x, y, 1, () => snailEye(ctx, v, side, "idle"));
      }
    },
    mouth: (ctx, v) => snailMouth(ctx, v, "smile"),
    worn: {
      ahead: 19,
      paint(ctx, v) {
        const { x, y } = shadesAt(v, "low");
        for (const which of ["far", "near"] as const)
          at(ctx, x, y, 1, () => paintShades(ctx, v, which, false));
      },
    },
    box: [-70, -170, 70, 44],
  },
  emberwing: {
    field: balloonIn("full"),
    from: { x: -114, y: 92, z: -114 },
    size: { x: 228, y: 154, z: 228 },
    views: slidBy(level([0, 36, 78]), balloonSlid),
    eyes: (ctx, v) => Lantern.paintEyes(ctx, v, "idle"),
    mouth: (ctx, v) => lanternMouth(ctx, v, "smirk"),
    box: [-116, -250, 116, -90],
  },
  "tidewyrm-eyes": {
    field: crabEye,
    from: { x: -66, y: -4, z: -16 },
    size: { x: 132, y: 62, z: 52 },
    views: slidBy(level([0, 45, 90]), Crab.SLIPPED),
    balls: { apart: CRAB_EYE.x, ahead: CRAB_EYE.z, above: -100 },
    eyes: (ctx, v) => Crab.paintEyes(ctx, v, "idle", LAGOON),
    mouth: () => {},
    box: [-70, -66, 70, 6],
  },
  "tidewyrm-mouth": {
    field: CRAB_BODY,
    from: { x: -80, y: 4, z: 0 },
    size: { x: 160, y: 90, z: 106 },
    views: Crab.SLIPPED.map((slid, i) => ({
      bow: 0,
      yaw: i * 45,
      tilt: PITCH,
      slid,
    })),
    axis: 50,
    eyes: (ctx, v) => Crab.paintCheeks(ctx, FACED[v], LAGOON),
    mouth: (ctx, v) => Crab.paintMouth(ctx, v, "grin", LAGOON),
    box: [-110, -95, 110, 24],
  },
  "storm-twins-0": umbrella("fz"),
  "storm-twins-1": umbrella("ck"),
};

/** Page pixels to a unit of a head, and units between two samples of its solid. */
export const FINE = 5,
  STEP = 2;
function picture([l, t, r, b]: Box, paint: (ctx: Ctx) => void): string {
  const canvas = document.createElement("canvas");
  canvas.width = (r - l) * FINE;
  canvas.height = (b - t) * FINE;
  const ctx = canvas2d(canvas, "a face for its model");
  ctx.scale(FINE, FINE);
  ctx.translate(-l, -t);
  paint(ctx);
  return canvas.toDataURL();
}
/** The solid sampled, x running fastest, as base64 of 32-bit floats. */
function sampled({ field, from, size }: HeadForm) {
  const [nx, ny, nz] = [size.x, size.y, size.z].map(
      (long) => Math.round(long / STEP) + 1,
    ),
    values = new Float32Array(nx * ny * nz);
  let i = 0;
  for (let z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++)
        values[i++] = field(
          from.x + x * STEP,
          from.y + y * STEP,
          from.z + z * STEP,
        );
  const bytes = new Uint8Array(values.buffer);
  let text = "";
  for (let b = 0; b < bytes.length; b += 0x8000)
    text += String.fromCharCode(...bytes.subarray(b, b + 0x8000));
  return { count: [nx, ny, nz], values: btoa(text) };
}
/** One head, for face-blender/measure.py. */
export function headForm(name: string) {
  const form = HEAD_FORMS[name],
    drawn = (v: number) => ({
      eyes: picture(form.box, (c) => form.eyes(c, v)),
      mouth: picture(form.box, (c) => form.mouth(c, v)),
      worn: form.worn && picture(form.box, (c) => form.worn!.paint(c, v)),
    });
  return {
    name,
    step: STEP,
    fine: FINE,
    from: [form.from.x, form.from.y, form.from.z],
    box: form.box,
    views: form.views,
    axis: form.axis ?? 0,
    balls: form.balls,
    ahead: form.worn?.ahead,
    solid: sampled(form),
    drawn: form.views.map((_, v) => drawn(v)),
  };
}
