/**
 * How each of Coilworks' kinds (shapes.ts) is drawn: the comic's own things
 * (story/comic/scenery/paint/coilworks-*.ts and its neighbours) brought down
 * to the trail, and its small things at the trail's size.
 */
import {
  capBank,
  cone,
  crate,
  spool,
  type Prop,
} from "../../../../../world-art/conductor-ring-parts";
import {
  bloom,
  css,
  fbm,
  ink,
  mix,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { laundryBasket } from "../../../../comic/scenery/paint/coilworks-basket";
import { lightPool } from "../../../../comic/scenery/paint/coilworks-form";
import {
  house,
  streetLamp,
  type House,
} from "../../../../comic/scenery/paint/coilworks-houses";
import {
  machine,
  signalPost,
  standingCoil,
  switchLever,
} from "../../../../comic/scenery/paint/coilworks-machines";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import {
  laundry,
  washing,
} from "../../../../comic/scenery/paint/coilworks-street";
import {
  bucket,
  cart,
  hammer,
  horseshoe,
} from "../../../../comic/scenery/paint/magnet-yard";
import { acUnit, waterTank } from "../../../../comic/scenery/paint/neon-roof";
import { bigTransformer } from "../../../../comic/scenery/paint/switchyard";
import { drawComic, type ComicArt } from "../comic-prop";
import type { Stand } from "../stand";
import {
  ART_BOXES,
  COILWORKS_SHAPES,
  type ArtKind,
  type CoilworksKind,
} from "./shapes";

/** The town's houses, each painted where its box (ART_BOXES) says. */
const townHouse =
  (h: Pick<House, "roof" | "wall" | "side" | "seed">, lit: boolean) =>
  (c: Ctx) =>
    house(c, { x: 300, y: 640, s: 440, floors: 2, ...h }, lit);
const lamp = (side: House["side"], lit: boolean) => (c: Ctx) =>
  streetLamp(c, 100, 420, 400, side, lit);

/** Carts on carts where the magnets flung them, the heaviest below. */
function cartHeap(c: Ctx) {
  for (const [x, y, s, turn, col] of [
    [120, 380, 200, 0.04, COIL.wood],
    [330, 386, 210, -0.05, COIL.copperDeep],
    [510, 382, 190, 0.08, COIL.steel],
    [220, 272, 190, 0.24, COIL.verdigris],
    [430, 276, 190, -0.28, COIL.wood],
    [320, 180, 170, 0.5, COIL.copperDeep],
  ] as const)
    cart(c, x, y, s, turn, col);
}

/** A magnet and the small iron it has caught. */
const magnet = (side: 1 | -1) => (c: Ctx) => {
  const x = 200,
    foot = 428;
  const col = side > 0 ? COIL.tram : mix(COIL.west, COIL.night, 0.35);
  horseshoe(c, x, foot, 400, col, side);
  bucket(c, x - side * 112, foot - 250, 76, -side * 1.52);
  hammer(c, x + side * 78, foot - 292, side * 0.32);
  if (side > 0) bucket(c, x + 46, foot - 4, 68, 0.5);
};

const ART: Readonly<Record<ArtKind, (c: Ctx, seed: number) => void>> = {
  washhouse: laundry,
  washingLine: washing,
  laundryBasket,
  copperHouse: townHouse(
    { roof: "vault", wall: "rust", side: "west", seed: 21 },
    true,
  ),
  coilHouse: townHouse(
    { roof: "gable", wall: "teal", side: "west", seed: 25 },
    true,
  ),
  darkHouse: townHouse(
    { roof: "gable", wall: "plum", side: "west", seed: 23 },
    false,
  ),
  darkCoilHouse: townHouse(
    { roof: "vault", wall: "slate", side: "west", seed: 27 },
    false,
  ),
  blueLamp: lamp("west", true),
  deadLamp: lamp("west", false),
  goldLamp: lamp("east", true),
  waterTank: (c) => waterTank(c, 135, 364, 210),
  acUnit: (c) => acUnit(c, 130, 160, 210),
  bigTransformer,
  signalPost: (c) => signalPost(c, 100, 430, 420, ["dark", "amber"]),
  redMagnet: magnet(1),
  blueMagnet: magnet(-1),
  cartHeap,
  lever: (c) => switchLever(c, 130, 250, 230, false),
  ringCoil: (c, seed) => standingCoil(c, 140, 555, 1.9, seed),
};
/** Room round a box for its light and shade; more for what lights a street. */
const PAD = 120;
const LIT_PAD = 330;
const LIGHTS: ReadonlySet<ArtKind> = new Set([
  "copperHouse",
  "coilHouse",
  "blueLamp",
  "goldLamp",
  "ringCoil",
]);

export const artOf = (kind: ArtKind, seed: number): ComicArt => ({
  box: ART_BOXES[kind],
  paint: (c) => ART[kind](c, seed),
  pad: LIGHTS.has(kind) ? LIT_PAD : PAD,
});

const borrowed = (kind: ArtKind) => (c: Ctx, s: Stand) =>
  drawComic(
    c,
    artOf(kind, s.seed),
    s,
    COILWORKS_SHAPES[kind].w * s.k,
    COIL.haze,
  );
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [kind, borrowed(kind)]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

/** A lit lamp, its light lying on the wet ground before it. */
const litLamp = (kind: "blueLamp" | "goldLamp") => (c: Ctx, s: Stand) => {
  const col = kind === "blueLamp" ? COIL.west : COIL.east;
  lightPool(c, s.x + 10 * s.k, s.y + 3, 56 * s.k, col, 0.42);
  BORROWED[kind](c, s);
};

/** One of the raid's machines, `k` of its size there, its middle at the foot. */
const raid = (prop: Prop, middle: number, k: number) => (c: Ctx, s: Stand) =>
  machine(c, prop, s.x - middle * k * s.k, s.y, k * s.k);

/** Rain lying in a low place, the storm's light on it. */
const pool = (side: House["side"]) => (c: Ctx, s: Stand) => {
  const w = 40 * s.k,
    d = 10 * s.k,
    y = s.y - d;
  const path = () => {
    c.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const [u, v] = [Math.cos(a), Math.sin(a)];
      const r = 0.62 + 0.7 * fbm(u * 1.1 + s.x / 40, v * 1.1, 4, 2);
      c.lineTo(s.x + u * w * r, y + v * d * r);
    }
    c.closePath();
  };
  c.save();
  path();
  c.clip();
  const g = c.createLinearGradient(0, y - d, 0, y + d);
  g.addColorStop(0, css(mix(COIL.night, COIL[side], 0.5)));
  g.addColorStop(1, css(mix(COIL.night, COIL.haze, 0.5)));
  c.fillStyle = g;
  c.fillRect(s.x - w * 1.4, y - d * 1.4, w * 2.8, d * 2.8);
  bloom(c, s.x - w * 0.2, y - d * 0.35, w * 0.55, d * 0.4, COIL.steelLit, 0.55);
  c.restore();
  path();
  ink(c, 1.4, 0.35);
};

export const COILWORKS_DRAW: Readonly<
  Record<CoilworksKind, (c: Ctx, s: Stand) => void>
> = {
  ...BORROWED,
  blueLamp: litLamp("blueLamp"),
  goldLamp: litLamp("goldLamp"),
  cableSpool: raid(spool(0, 0, 40, "#4f86ff"), 0, 0.62),
  goldSpool: raid(spool(0, 0, 40, "#ffc53d"), 0, 0.62),
  steelCrate: raid(crate(0, 0, 60, 26, 48, false, 2), 30, 0.7),
  capBank: raid(capBank(0, 0, 4, 1), 40, 0.7),
  tinBucket: (c, s) => bucket(c, s.x, s.y, 24 * s.k, s.flip ? -0.12 : 0.12),
  warningCone: raid(cone(0, 0), 0, 0.8),
  bluePuddle: pool("west"),
  goldPuddle: pool("east"),
};
