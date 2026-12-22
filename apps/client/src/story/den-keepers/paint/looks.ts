/**
 * How each Keeper is drawn in a den (docs/den-keepers.md): which of its
 * boss rig's pieces make each moving part, and in which pose. A part named
 * `blink` or `tap` is a face laid over the one at rest (it covers the same
 * outline), so the game only fades it in.
 *
 * Never loaded by the game (tests/unit/den-keepers.test.ts).
 */
import type { BodyId } from "../who";
import type { CragmuffPose } from "../../../boss-cragmuff";
import type { InkPose } from "../../../boss-inkpurr";
import type { LumiPose } from "../../../boss-lumiwick";
import type { PrismellPose } from "../../../boss-prismell";
import type { SnoozakuPose } from "../../../boss-snoozaku";
import type { LotlPose } from "../../../boss-tidelotl";
import type { TwinPose } from "../../../boss-vector-twins";
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { rainbowIn } from "./rainbow";
import { cloud, tubBack, tubFront } from "./seats";
import { drawPieces, RIGS, type KeeperRig } from "./rigs";

/**
 * A moving part's picture, back to front in its Keeper's list, drawn in
 * drawing units round the point the Keeper's feet stand on.
 */
export interface KeeperPart {
  name: string;
  /** `frame`: which of `frames`, in a strip. */
  paint(c: Ctx, frame?: number): void;
  /** A strip of so many pictures: a round of its steps. */
  frames?: number;
}

/** Parts of one rig, its floor point at (x, y), `k` drawing units a rig px. */
export function partsOf<Pose>(
  rig: KeeperRig<Pose>,
  at: { x?: number; y?: number; k: number; facing: number },
  base: Partial<Pose>,
) {
  return (
    name: string,
    keep: (key: string) => boolean,
    change: Partial<Pose> = {},
  ): KeeperPart => ({
    name,
    paint: (c) =>
      drawPieces(
        c,
        rig,
        rig
          .pieces({ ...rig.rest(), ...base, ...change }, at.facing)
          .filter((p) => keep(p.key)),
        at.x ?? 0,
        at.y ?? 0,
        at.k,
      ),
  });
}
export const only =
  (...keys: string[]) =>
  (key: string) =>
    keys.some((k) =>
      k.endsWith("*") ? key.startsWith(k.slice(0, -1)) : k === key,
    );
export const but =
  (...keys: string[]) =>
  (key: string) =>
    !only(...keys)(key);

function cragmuff() {
  const part = partsOf<CragmuffPose>(
    RIGS.cragmuff,
    { k: 0.5, x: -5, y: -4, facing: 1 },
    {},
  );
  const head = only("horns*", "head", "eyes", "mouth");
  return [
    part("body", only("legs", "body")),
    part("head", head),
    part("blink", head, { expr: "closed" }),
    part("tap", head, { expr: "glare", mouth: "roar" }),
  ];
}

function tidelotl() {
  // Sunk to its chin in the tub (seats.ts): its front covers the rest.
  const part = partsOf<LotlPose>(
    RIGS.tidelotl,
    { k: 0.46, y: -31, facing: 1 },
    {},
  );
  const face = only("body", "head", "eye*", "mouth", "pearl", "gillR*");
  // Its royal paw on the rim: it points as it gives its orders.
  const paw = partsOf<LotlPose>(
    RIGS.tidelotl,
    { k: 0.62, x: 24, y: -30, facing: 1 },
    {},
  );
  return [
    { name: "back", paint: tubBack },
    part("gills", only("gillL*")),
    part("body", face),
    part("blink", face, { expr: "closed" }),
    part("tap", face, { expr: "smug" as LotlPose["expr"], mouth: "open" }),
    { name: "front", paint: tubFront },
    paw("paw", only("legFR"), { legF: "up" }),
  ];
}

function inkpurr() {
  const part = partsOf<InkPose>(
    RIGS.inkpurr,
    { k: 0.68, y: 2, facing: 1 },
    { h: 74 },
  );
  const body = only("pawL", "body", "eyes", "mouth");
  return [
    part("puddle", only("puddle")),
    part("body", body),
    part("blink", body, { look: "closed" }),
    part("tap", body, { look: "idle", mouth: "grin", al: "up" }),
    part("tail", only("tail", "moon", "moonGlow")),
    part("paw", only("pawR")),
  ];
}

function snoozaku() {
  // Lying down asleep; tapped, it opens one eye by half.
  const part = partsOf<SnoozakuPose>(
    RIGS.snoozaku,
    { k: 0.5, y: -6, facing: 1 },
    { curl: 1, expr: "closed", mouth: "sleep", sy: 0.94, sx: 1.03 },
  );
  const head = only("head", "mouth", "trunk", "eyes", "cap");
  return [
    { name: "back", paint: cloud("back") },
    part("body", only("body")),
    { name: "front", paint: cloud("front") },
    part("head", head),
    part("tap", head, { expr: "idle", mouth: "smile" }),
    {
      name: "zz",
      paint: (c: Ctx) =>
        drawPieces(
          c,
          RIGS.snoozaku,
          [
            {
              key: "zz",
              piece: "zz",
              x: 0,
              y: 0,
              rot: -0.2,
              sx: 1,
              sy: 1,
              alpha: 1,
            },
          ],
          48,
          -92,
          0.8,
        ),
    },
  ];
}

/** Its neck, shell, horns and head apart: it pulls them all in. */
function prismell() {
  const part = partsOf<PrismellPose>(RIGS.prismell, { k: 0.62, facing: 1 }, {});
  const head = only("neck", "head", "eyes", "mouth");
  const shell = part("shell", only("shell", "heart", "shield", "coreGlow"));
  return [
    part("body", only("body")),
    shell,
    { name: "rainbow", paint: rainbowIn(shell.paint, -14, -56) },
    part("glints", only("glint*")),
    part("horns", only("ant*")),
    part("head", head),
    part("blink", head, { look: "closed" }),
    part("tap", head, { look: "closed", mouth: "open" }),
  ];
}

/** `warm` is its paper with the flame high, `sleepy` with it low. */
function lumiwick() {
  const part = partsOf<LumiPose>(
    RIGS.lumiwick,
    { k: 0.46, facing: 1 },
    { h: 118, fl: 1.9 },
  );
  const body = but("halo", "wick*", "arm*");
  return [
    part("halo", only("halo")),
    part("wick", only("wick*")),
    part("ribbon-far", only("armL*")),
    part("ribbon-near", only("armR*")),
    part("body", body),
    part("warm", body, { heat: 1, flare: 1 }),
    part("blink", body, { expr: "closed" }),
    part("tap", body, { mouth: "grin" }),
    part("sleepy", body, { expr: "closed", dim: 0.6 }),
  ];
}

/** Its legs apart from its bell: they paddle as it floats. */
const twin =
  (rig: "fizz" | "crackle", tap: Partial<TwinPose>) => (): KeeperPart[] => {
    const part = partsOf<TwinPose>(RIGS[rig], { k: 0.56, facing: 1 }, {});
    const bell = but("aura", "tent*");
    return [
      part("legs", only("tent*")),
      part("body", bell),
      part("blink", bell, { blink: true }),
      part("tap", bell, tap),
    ];
  };

/** Each at rest: on the floor, or in the air. */
export const LOOKS: Record<BodyId, () => KeeperPart[]> = {
  grumblecrag: cragmuff,
  tidewyrm: tidelotl,
  gloomshade: inkpurr,
  somnara: snoozaku,
  prismatail: prismell,
  emberwing: lumiwick,
  fizz: twin("fizz", { mouth: "open", look: "wide" as TwinPose["look"] }),
  crackle: twin("crackle", {
    mouth: "grit",
    look: "glare" as TwinPose["look"],
  }),
};
