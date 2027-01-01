import { MENU_GROUND_FLAT } from "../../apps/client/src/ground";
import { fighterMoveMs } from "../../apps/client/src/lobby/fighter-move";
import { SELECTION_PREVIEW } from "../../apps/client/src/shop-preview-layout";
import {
  drawCollectionEntrance,
  drawCollectionVictory,
  playCollectionEntrance,
  sceneSeconds,
} from "../../apps/client/src/skins/collection-fx";
import {
  SPREAD_ROWS,
  SPREAD_STEP,
  type Spread,
} from "../../apps/client/src/skins/effect-spread";
import { ownScene, type OwnScene } from "../../apps/client/src/skins/own-scene";
import {
  drawAnyParticle,
  stepParticle,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import type { StageBox } from "../../apps/client/src/shop-stage-camera";
import { outlineRecorder, type InkBox } from "./outline";

export type EffectSlot = "entrance" | "victory";
type Particle = FxParticle & { age: number };

/** Paint fainter than this isn't seen on the menu's black. */
const FAINTEST = 0.08;
/** Frames as a phone draws them, in seconds. */
const FRAME = 1 / 50;
/** Random bursts are played this often; the widest play counts. */
const PLAYS = 6;
/** What a burst leaves in the air after the move is followed this long. */
const AFTER = 0.8;
const { scale } = SELECTION_PREVIEW;
/** Each row's top and bottom (y in rig units, the fighter at 0). */
const ROWS = SPREAD_ROWS.map((top, row) => [
  WORLD_ART.fighterFeet - top,
  row ? WORLD_ART.fighterFeet - SPREAD_ROWS[row - 1] : Infinity,
]);
const SIDES = ["left", "right"] as const;
/** Widens `a` to hold `b` too, step by step. */
const widen = (a: Spread, b: Spread) => {
  for (const side of SIDES)
    b[side].forEach((steps, row) =>
      steps.forEach((reach, step) => {
        a[side][row][step] = Math.max(a[side][row][step] ?? 0, reach);
      }),
    );
};
const empty = () => ({
  left: ROWS.map((): number[] => []),
  right: ROWS.map((): number[] => []),
});

/** Every entrance or victory a fighter can wear, sold or earned. */
export const wornEffects = (slot: EffectSlot) => [
  ...new Set([
    ...LOOK_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, item]) => item.slot === slot)
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
  ]),
];

/** Every scene a skin brings of its own, by its name: each skin that shares it. */
export const ownScenes = (slot: EffectSlot) => {
  const byId = new Map<string, OwnScene[]>();
  for (const { id } of CHAMPION_SKINS) {
    const scene = ownScene(slot, id);
    if (scene) byId.set(scene.id, [...(byId.get(scene.id) ?? []), scene]);
  }
  return byId;
};

/** The same "random" numbers for the same `seed`, while `run` runs. */
function seeded<T>(seed: number, run: () => T): T {
  const real = Math.random;
  let state = seed * 2654435761;
  Math.random = () => {
    state = (Math.imul(state ^ (state >>> 15), 2246822507) + 0x9e3779b9) | 0;
    return ((state ^ (state >>> 13)) >>> 0) / 2 ** 32;
  };
  try {
    return run();
  } finally {
    Math.random = real;
  }
}

/** Notes how far the ink of `t` seconds in goes, in rig units: `unit` long in
 *  the drawing. */
function note(
  seen: Spread,
  r: ReturnType<typeof outlineRecorder>,
  t: number,
  unit: number,
) {
  const step = Math.floor(t / SPREAD_STEP + 1e-6);
  for (const side of SIDES)
    ROWS.forEach(([top, bottom], row) => {
      const reach = r.reach(top * unit, bottom * unit)[side] / unit;
      seen[side][row][step] = Math.max(seen[side][row][step] ?? 0, reach);
    });
}

/** One play on the Lobby's stage: how far its ink goes in each step, in rig units. */
function play(slot: EffectSlot, id: string) {
  const seconds =
      fighterMoveMs(slot === "entrance" ? "wave" : "victory", id) / 1000,
    seen = empty();
  let particles: Particle[] = [],
    random = false;
  const emit = (p: FxParticle) => {
    random = true;
    particles.push({ ...p, age: 0 });
  };
  if (slot === "entrance") playCollectionEntrance(emit, id, 0, 0, scale);
  for (let frame = 0; frame * FRAME < seconds + AFTER; frame++) {
    const t = frame * FRAME,
      r = outlineRecorder(FAINTEST),
      g = r.g as never;
    if (t < seconds) {
      if (slot === "entrance") drawCollectionEntrance(g, id, 0, 0, scale, t, g);
      else drawCollectionVictory(g, id, 0, 0, scale, t);
    }
    for (const p of particles) stepParticle(p, FRAME);
    particles = particles.filter((p) => p.age < p.life);
    for (const p of particles) drawAnyParticle(g, p, 1 - p.age / p.life);
    note(seen, r, t, scale);
  }
  return { seen, random };
}

/** How far to each side an effect is seen in each row and step, in whole rig units. */
export function measureSpread(slot: EffectSlot, id: string): Spread {
  const widest = empty();
  for (let run = 1; run <= PLAYS; run++) {
    const { seen, random } = seeded(run, () => play(slot, id));
    widen(widest, seen);
    // A scene without particles plays the same every time.
    if (!random) break;
  }
  return inWholeUnits(widest);
}

/** The same for a scene skins bring of their own: the widest of theirs. */
export function measureOwnSpread(slot: EffectSlot, id: string): Spread {
  const widest = empty();
  for (const { length, draw } of ownScenes(slot).get(id) ?? [])
    for (let t = 0; t < length; t += FRAME) {
      const r = outlineRecorder(FAINTEST),
        g = r.g as never;
      draw(g, g, t, MENU_GROUND_FLAT, false);
      note(widest, r, t, 1);
    }
  return inWholeUnits(widest);
}

/** Rounded up, without the empty steps at the end. */
function inWholeUnits(widest: Spread): Spread {
  for (const side of SIDES)
    for (const steps of widest[side]) {
      while (steps.length && !(steps.at(-1)! > 0)) steps.pop();
      steps.forEach((reach, step) => (steps[step] = Math.ceil(reach)));
    }
  return widest;
}

/** What a box still counts (fainter than for the spreads: a floor's glow is laid in several faint
 *  ellipses, which show together). */
const FAINTEST_LAID = 0.05;
/** How long a scene may take to come in (seconds). */
export const COMING_IN = 0.25;

/**
 * The box round all an effect's drawing shows over its whole run, in rig units
 * from its fighter's middle, on the menus' stages: what the Shop's camera fits
 * (skins/scene-box.ts). What it throws loose (an entrance's particles) is left
 * out: those may fly out of the picture. So is where a thing is while it still
 * falls in from the sky, before the stage has grown (wide-stage.ts): it comes
 * in over the edge, and the camera doesn't keep an empty sky for it.
 */
const drawnBox = (
  seconds: number,
  draw: (r: ReturnType<typeof outlineRecorder>, t: number) => void,
): InkBox => {
  const box: InkBox = { left: 0, right: 0, up: 0, down: 0 };
  for (let t = COMING_IN; t < seconds; t += FRAME) {
    const r = outlineRecorder(FAINTEST_LAID);
    draw(r, t);
    const now = r.box();
    for (const side of BOX_SIDES) box[side] = Math.max(box[side], now[side]);
  }
  return box;
};
const BOX_SIDES = ["left", "right", "up", "down"] as const;
const wholeBox = (box: InkBox): StageBox => ({
  left: Math.ceil(box.left),
  right: Math.ceil(box.right),
  up: Math.ceil(box.up),
  down: Math.ceil(box.down),
});
export const measureBox = (slot: EffectSlot, id: string) =>
  wholeBox(
    drawnBox(sceneSeconds(id), ({ g }, t) =>
      slot === "entrance"
        ? drawCollectionEntrance(
            g as never,
            id,
            0,
            0,
            1,
            t,
            g as never,
            MENU_GROUND_FLAT,
          )
        : drawCollectionVictory(g as never, id, 0, 0, 1, t, MENU_GROUND_FLAT),
    ),
  );
/** The same for a scene skins bring of their own: the widest of theirs. */
export function measureOwnBox(slot: EffectSlot, id: string): StageBox {
  const boxes = (ownScenes(slot).get(id) ?? []).map(({ length, draw }) =>
    drawnBox(length, ({ g }, t) =>
      draw(g as never, g as never, t, MENU_GROUND_FLAT, false),
    ),
  );
  const most = (side: keyof InkBox) => Math.max(...boxes.map((b) => b[side]));
  return wholeBox({
    left: most("left"),
    right: most("right"),
    up: most("up"),
    down: most("down"),
  });
}
