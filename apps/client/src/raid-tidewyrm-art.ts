import { drawnAnew } from "./boss-skills/switch";
import { FACING } from "./boss-tidelotl";
import { paintTidelotl } from "./boss-tidelotl-rig";
import { bossRedesignOf } from "./boss-redesign/registry";
import type { TidelotlDesign } from "./boss-redesign/tidelotl/design";
import { fxFor } from "./fx-engine";
import { noteTidelotl } from "./tidelotl-attack-fx";
import { groundHeight } from "../../../packages/shared/src/world-art";
import { bossLife } from "./raid-boss-life";
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import {
  highTideRise,
  isRaider,
  TIDEWYRM,
  type RaidWarning,
} from "../../../packages/shared/src/raid";
import { inCompany } from "../../../packages/shared/src/raid-company";
import {
  drawPops,
  popBubble,
  soapBubble,
  type Pop,
} from "./world-art/tide-bubbles";
import {
  highAndDry,
  seaLevel,
} from "../../../packages/shared/src/story/nobody-leaves";
import {
  drawFifthIsland,
  drawReefLine,
  drawSeabedFrame,
  putDuneFoot,
  seabedPieces,
} from "./story/keepers/tidelotl-sand";
import {
  islandReach,
  standsInRing,
} from "../../../packages/shared/src/raid-safe-place";
import type { RaidBossCue } from "./raid-boss-motion";
import {
  beginMapFrame,
  madeAtlas,
  mapAtlas,
  mapLayers,
  raidMapLow,
} from "./raid-map-atlas";
import { dropFinds, findsReady } from "./lagoon/finds";
import { FLOOD, lagoonName, lagoonPieces } from "./raid-lagoon-pieces";
import {
  drawAscendantTideWarning,
  drawBreakerWall,
} from "./ascendant-tidelotl-art";
import { paintAscendantTideAura } from "./boss-spell-art";
import { Lingering } from "./lingering";

/**
 * Tidewyrm (shown as Tidelotl) and the Lagoon Court, drawn live each frame: the islands (they
 * crack and sink), the flood, waves, bubbles, prisons, the whirlpool, every
 * warning, and Tidelotl itself. Warning edges are exact server radii;
 * only fills pulse, so the danger boundary never moves.
 */
type G = Phaser.GameObjects.Graphics;
const DEEP = 0x13606b,
  PEARL_GLOW = 0xbff6ff,
  FIN = 0xffa8c8,
  DANGER = 0xff4059,
  WATER = 0x7fe9ff,
  LOW_WAVE = 0xffd982,
  FOAM = 0xfff6dc;

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
}
/** Per-graphics memory: what changed since the last frame (for cues and splashes). */
class TideMotion {
  seed = -1;
  serverTime = -1;
  time = 0;
  clock?: number;
  submerged = false;
  strands = 0;
  hp = 0;
  phase = 1;
  result: unknown = null;
  seen = new Set<number>();
  sinking = new Map<number, number>();
  surfacedAt = -10;
  divedAt = -10;
  /** When the last new phase began (its roar). */
  roarAt = -10;
  deathAt = -1;
  drops: Drop[] = [];
  serial = 0;
  splash(x: number, y: number, n: number, reduced: boolean) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const a = ++this.serial * 2.39996,
        speed = 50 + (this.serial % 7) * 22;
      this.drops.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: -90 - Math.abs(Math.sin(a)) * 160,
        age: 0,
        life: 0.6 + (this.serial % 5) * 0.1,
        size: 2 + (this.serial % 4),
      });
    }
    this.drops = this.drops.slice(-90);
  }
}
const motions = new WeakMap<G, TideMotion>();

/** Of its drawn views (FACING), its side; every later one shows its back. */
const SIDE_VIEW = 2;
const progressOf = (w: RaidWarning, now: number) =>
  w.startedAt === undefined
    ? 1
    : Math.max(
        0,
        Math.min(1, (now - w.startedAt) / Math.max(0.01, w.at - w.startedAt)),
      );

/**
 * Texels per world unit in the atlas: 1.5 keeps lines and edges crisp at
 * the battle's density and the atlas near 7 MB of GPU memory (2 cost 13-15).
 */
const LAGOON_K = 1.5;
/**
 * The islands' pieces for this raid; a story room's have its dry seabed too.
 * None until the picture of what lies on the hills has come (lagoon/finds.ts):
 * the loading screen waits for it (lagoonReady).
 */
function lagoonAtlas(scene: Phaser.Scene, state: Snapshot) {
  const R = islandRadius(state),
    key = `lagoon-atlas-${R}${state.story ? "-story" : ""}`,
    made = madeAtlas(scene, key);
  if (made || !findsReady()) return made;
  const pieces = () => [
    ...lagoonPieces(R),
    ...(state.story ? seabedPieces(R) : []),
  ];
  const atlas = mapAtlas(scene, key, pieces, LAGOON_K);
  dropFinds();
  return atlas;
}
/** The islands' radius in this raid (Spring Tide makes them bigger). */
const islandRadius = (state: Snapshot) =>
  state.raid?.islands?.[0]?.radius ??
  (state.raid?.trait === "spring-tide"
    ? TIDEWYRM.springIslandRadius
    : TIDEWYRM.islandRadius);
/** Whether the lagoon's atlas is drawn, or the raid needs none. Asked while
 * the match loads, it is drawn then, not mid-fight. */
export const lagoonReady = (scene: Phaser.Scene, state: Snapshot) =>
  state.raid?.boss !== "tidewyrm" || !!lagoonAtlas(scene, state);

/** How long Tidelotl is seen sinking when it dives, before only its shadow shows. */
const DIVE_SECONDS = 0.5;
/** Tidelotl's size once the sea has left it: small enough for its own bubble. */
const RESCUE_SIZE = 0.47;
/** The dark shape and the wake that show where it swims, `shown` (0–1) of them. */
function paintSwimming(
  g: G,
  { x, y }: { x: number; y: number },
  t: number,
  shown: number,
  reduced: boolean,
  tip?: TidelotlDesign["tip"] | null,
) {
  g.fillStyle(DEEP, 0.45 * shown).fillEllipse(x, y, 120, 46);
  tip?.(g, { x, y }, reduced ? 0 : t, shown);
  for (let k = 0; k < 2; k++) {
    const p = reduced ? 0.5 : (t * 1.2 + k / 2) % 1;
    g.lineStyle(2, 0xd9f5f0, 0.4 * (1 - p) * shown).strokeEllipse(
      x,
      y,
      120 + p * 70,
      groundHeight(120 + p * 70),
    );
  }
}
/** How long an island takes to go under, or to come back up (seconds). */
const SINK_SECONDS = 0.9;
interface IslandMemory {
  sunk: boolean;
  anim?: { kind: "sinking" | "rising"; at: number };
}
const lagoonMemory = new WeakMap<
  G,
  { seed: number; islands: IslandMemory[]; flood: Lingering<number> }
>();
/** How long the water takes to drain once High Tide is over (s). */
const DRAINS = 0.55;
const ease = (p: number) => p * p * (3 - 2 * p);
/** Beaten, it is gone this long after (s); held still, it is whole at first. */
const FALL_SECONDS = 2.2,
  HELD_SECONDS = 0.6;
/**
 * Tidelotl `age` seconds after it is beaten: how far it has sunk, or, for the
 * redesign with Reduce motion (`still`), how much of it is still seen where it
 * lies. Version 1's held still is gone at once.
 */
export function tidelotlFalls(age: number, reduced: boolean, still: boolean) {
  const part = (from: number) =>
    Math.max(0, Math.min(1, (age - from) / (FALL_SECONDS - from)));
  if (still) return { sink: 0, seen: 1 - ease(part(HELD_SECONDS)) };
  return { sink: reduced ? 1 : part(0), seen: undefined };
}

/**
 * The floor features: islands (dry, cracked, sinking, sunk, gone, rising) and
 * the High Tide flood around them, as painted pieces (raid-lagoon-pieces.ts).
 */
export function drawLagoon(
  g: G,
  state: Snapshot,
  reduced: boolean,
  clock = state.time,
) {
  const r = state.raid!;
  const islands = r.islands ?? [];
  const scene = g.scene;
  if (!scene) return;
  const layers = beginMapFrame(g, lagoonAtlas(scene, state));
  if (!layers) return;
  const L = layers.under;
  const low = raidMapLow();
  const t = state.time;
  const m = reduced ? 0 : 1;
  // What changed since the last frame: an island going under or coming back.
  let mem = lagoonMemory.get(g);
  if (!mem || mem.seed !== r.seed || mem.islands.length !== islands.length) {
    mem = {
      seed: r.seed,
      islands: islands.map((i) => ({ sunk: !!i.sunk })),
      flood: new Lingering(DRAINS),
    };
    lagoonMemory.set(g, mem);
  }
  const flooded = (r.floodUntil ?? 0) > t;
  const together = inCompany(r, state.players.filter(isRaider).length);
  // Over, it drains off the floor rather than being gone from one frame.
  const water = mem.flood.follow(flooded ? highTideRise(r, t) : undefined, t);
  if (water) {
    const { it: rise, left } = water;
    // Water over the whole floor; islands stay dry above it.
    // A clearly visible tint: the flood piece one and a half times over.
    // The first of them was there already (tideSeeps).
    // All of it under what the skills lay on the floor: its own foam running
    // in, and a whirlpool, are seen whole on it.
    layers.bed.put("flood", FLOOD.x, FLOOD.y, { a: left });
    layers.bed.put("flood", FLOOD.x, FLOOD.y, { a: 0.5 * rise * left });
    // Rolling swell rows across the flood (the same 180 px drift as before).
    // Drawn anew its little waves are scattered (boss-skills/tidelotl/tide.ts).
    const off = (m * t * 50) % 180;
    for (let j = 0; j < 7 && !drawnAnew(state.raid!); j++)
      L.put("swell", 60 + off - 90, 70 + j * 116 - 24, {
        a: 0.7 * rise * left,
      });
  }
  // Before it comes the floor is already wet, and wetter by the moment: wall to
  // wall round the dry islands, so it is plain that all of it will hurt.
  const seeps = tideSeeps(r.warnings, t);
  if (seeps) layers.bed.put("flood", FLOOD.x, FLOOD.y, { a: seeps });
  drawSeabedFrame(L, state, reduced);
  // The shallows, ripples and foam round an island go out with the sea.
  const sea = seaLevel(r.story?.rescue, t);
  const N = lagoonName;
  for (const [i, isl] of islands.entries()) {
    const { x, y } = isl;
    const R = isl.radius;
    const seen = mem.islands[i];
    if (!!isl.sunk !== seen.sunk) {
      seen.anim = reduced
        ? undefined
        : { kind: isl.sunk ? "sinking" : "rising", at: clock };
      seen.sunk = !!isl.sunk;
    }
    const q = seen.anim ? (clock - seen.anim.at) / SINK_SECONDS : 1;
    if (q >= 1 || q < 0) seen.anim = undefined;
    const an = seen.anim,
      p = an ? ease(q) : 0;
    if (isl.gone && !an) {
      L.put(N.gone(R, i), x, y);
      continue;
    }
    // How much of the dry island shows (1 dry, 0 under water).
    const dry = !an ? (isl.sunk ? 0 : 1) : an.kind === "sinking" ? 1 - p : p;
    if (dry < 1) {
      L.put(isl.gone ? N.gone(R, i) : N.sunk(R, i), x, y, { a: 1 - dry });
      if (!isl.gone && dry === 0 && !low)
        for (let b = 0; b < 2; b++) {
          // Bubbles rise from the "comes back" ring.
          const ph = reduced
              ? 0.4 + b * 0.3
              : (t * 0.55 + b * 0.5 + i * 0.21) % 1,
            ang = i * 1.7 + b * 2.6;
          L.put(
            "drop",
            x + Math.cos(ang) * R * 0.35,
            y + Math.sin(ang) * R * 0.35 - ph * 10,
            { s: 0.8 + ph * 0.9, a: 0.85 * Math.sin(ph * Math.PI) },
          );
        }
    }
    if (an) {
      // A ring of spray leaves the shore as it goes under / closes in as it rises.
      const rr = an.kind === "sinking" ? R + 4 + q * 46 : R + 40 - q * 36;
      L.put("ripple", x, y, { s: rr / 100, a: 0.9 * Math.sin(q * Math.PI) });
      L.put("ripple", x, y, {
        s: (rr - 14) / 100,
        a: 0.5 * Math.sin(q * Math.PI),
        rot: 1.3,
      });
    }
    if (dry <= 0) continue;
    const sb = an ? 0.955 + 0.045 * dry : 1;
    if (sea < 1) putDuneFoot(L, isl, (1 - sea) * dry);
    L.put(N.base(R), x, y, { a: (1 - 0.6 * (water?.left ?? 0)) * dry * sea });
    if (!flooded && !an && !low)
      for (let r2 = 0; r2 < 2; r2++) {
        const ph = reduced
          ? 0.35 + r2 * 0.4
          : (t * 0.32 + r2 / 2 + i * 0.13) % 1;
        L.put("ripple", x, y, {
          s: (R + 5 + ph * 30) / 100,
          rot: r2 * 2.1 + i,
          a: 0.5 * (1 - ph) * Math.min(1, ph * 5) * sea,
        });
      }
    // Foam where the flood laps at the shore, at R + 10.
    if (water)
      L.put(N.surf(R), x, y, {
        s: (R + 10 + m * Math.sin(t * 4 + i) * 2) / (R + 10),
        a: Math.min(1, water.it * 1.4) * water.left * dry,
      });
    // Its own shallows and lace, breathing with the sea.
    L.put(N.shallows(R, i), x, y, {
      s: sb * (1 + m * 0.01 * Math.sin(t * 1.4 + i)),
      a: (0.9 + 0.1 * Math.sin(t * 1.3 * m + i * 1.7)) * dry * sea,
    });
    L.put(N.body(R, i), x, y, { s: sb, a: dry });
    // Cracks from strands: one more and it sinks.
    for (let c = 0; c < Math.min(2, isl.cracks); c++)
      L.put(N.crack(R, i, c), x, y, { s: sb, a: dry });
    if (isl.cracks >= 2)
      L.put(N.soggy(R, i), x, y, {
        s: sb,
        a: dry * (0.75 + 0.25 * Math.sin(t * 3 * m + i)),
      });
    if (!low) {
      const gl = reduced ? 0.6 : Math.max(0, Math.sin(t * 2.3 + i * 2.1));
      L.put(
        "glint",
        x + Math.cos(-2.35) * (R - 3),
        y + Math.sin(-2.35) * (R - 3),
        {
          add: true,
          a: gl * dry,
          s: 0.8 + gl * 0.4,
        },
      );
    }
    // Under High Tide, show how full each island is (two fit).
    if (flooded && together && !isl.sunk) {
      const on = state.players.filter(
        (pl) =>
          !pl.raidBoss &&
          pl.hp > 0 &&
          standsInRing(pl, isl, isl.radius + islandReach(r, t)),
      ).length;
      for (let s = 0; s < TIDEWYRM.islandCapacity; s++)
        L.put(s < on ? "pipOn" : "pipOff", x - 9 + s * 18, y - R - 16);
      if (on > TIDEWYRM.islandCapacity) {
        const pulse = reduced ? 1 : 0.7 + 0.3 * Math.sin(t * 8);
        if (!low) L.put(N.redGlow(R), x, y, { add: true, a: 0.8 * pulse });
        // The exact over-capacity ring at R + 3.
        L.put(N.red(R), x, y);
      }
    }
  }
  drawReefLine(L, state, reduced);
  drawFifthIsland(L, state, reduced);
}

/** High Tide's warning: the water's edge glows all round; get on an island. */
function drawHighTideWarning(
  g: G,
  state: Snapshot,
  progress: number,
  pulse: number,
  reduced: boolean,
) {
  const L = mapLayers(g)?.under;
  if (!L) return;
  const low = raidMapLow();
  const t = state.time;
  // The glow along the walls and round the corners, one depth and one strength.
  const ga = (0.55 + 0.45 * progress) * pulse;
  const x0 = 36,
    y0 = 36,
    x1 = 1564,
    y1 = 864,
    c = 40;
  const hw = (x1 - x0 - 2 * c) / 64,
    vh = (y1 - y0 - 2 * c) / 64;
  const turn = Math.PI / 2;
  for (const [x, y, rot, sx] of [
    [x0 + c, y0, 0, hw],
    [x1, y0 + c, turn, vh],
    [x1 - c, y1, 2 * turn, hw],
    [x0, y1 - c, -turn, vh],
  ]) {
    L.put("rimGlow", x, y, { rot, sx, a: ga });
    L.put("rimLine", x, y, { rot, sx });
  }
  for (const [x, y, rot] of [
    [x0 + c, y0 + c, 0],
    [x1 - c, y0 + c, turn],
    [x1 - c, y1 - c, 2 * turn],
    [x0 + c, y1 - c, -turn],
  ]) {
    L.put("rimCornerGlow", x, y, { rot, a: ga });
    L.put("rimCorner", x, y, { rot });
  }
  for (const island of state.raid!.islands ?? [])
    if (!island.sunk && !island.gone) {
      const R = island.radius;
      if (!low)
        L.put(lagoonName.goldGlow(R), island.x, island.y, {
          add: true,
          a: 0.45 + 0.4 * pulse,
        });
      // The exact ring: an island holds a raider out to its outer edge.
      L.put(lagoonName.gold(R), island.x, island.y, { a: 0.6 + 0.4 * pulse });
      L.put(
        "chevron",
        island.x,
        island.y - R - 16 - (reduced ? 0 : Math.abs(Math.sin(t * 4)) * 3),
      );
    }
}

/** Version 1's: its two top gill fronds. */
function paintFronds(
  g: G,
  { x, y }: { x: number; y: number },
  _time: number,
  alpha: number,
) {
  for (const s of [-1, 1]) {
    g.fillStyle(FIN, alpha).fillTriangle(
      x + s * 6,
      y + 4,
      x + s * 20,
      y - 20,
      x + s * 16,
      y + 4,
    );
    g.fillStyle(0xffe0ec, alpha * 0.8).fillCircle(x + s * 20, y - 20, 3);
  }
}
/** Every Tidewyrm warning and live attack. Returns false for kinds it doesn't draw. */
export function drawTidewyrmWarning(
  g: G,
  state: Snapshot,
  w: RaidWarning,
  reduced: boolean,
) {
  const r = state.raid!;
  const t = state.time;
  const pulse = reduced ? 1 : 0.86 + Math.sin(t * 8) * 0.14;
  const progress = progressOf(w, t);
  // Ascendant Tidelotl's Breaker Wall and Geyser Line.
  if (w.kind === "breaker" || w.kind === "geyser")
    return drawAscendantTideWarning(g, state, w, reduced);
  if (w.kind === "dive") {
    const locked = w.lockAt !== undefined && t >= w.lockAt;
    const murky = r.trait === "murky";
    const color = locked ? DANGER : WATER;
    // Ripples spreading from the point that follows the raider.
    for (let k = 0; k < 3; k++) {
      const phase = reduced ? k / 3 : (t * 1.6 + k / 3) % 1;
      g.lineStyle(3, color, (murky ? 0.35 : 0.85) * (1 - phase)).strokeCircle(
        w.x,
        w.y,
        18 + phase * (w.radius - 18),
      );
    }
    if (locked) {
      // The exact splash ring once it stops following.
      g.fillStyle(DANGER, 0.16 * pulse).fillCircle(w.x, w.y, w.radius);
      g.lineStyle(4, DANGER, 1).strokeCircle(w.x, w.y, w.radius);
      g.lineStyle(5, 0xffd1d6, 0.95)
        .beginPath()
        .arc(
          w.x,
          w.y,
          w.radius - 12,
          -Math.PI / 2,
          -Math.PI / 2 + progress * Math.PI * 2,
          false,
        )
        .strokePath();
    }
    // What shows of Tidelotl cuts the water at the centre.
    const tip = bossRedesignOf("tidewyrm")?.tip ?? paintFronds;
    tip(g, w, reduced ? 0 : t, murky ? 0.42 : 0.95);
    return true;
  }
  if (w.kind === "wave") {
    drawWaveWarning(g, w, progress, pulse, reduced ? 0 : t);
    return true;
  }
  if (w.kind === "bubbles") {
    const aim = Math.atan2(w.ty - w.y, w.tx - w.x),
      spread = w.spread ?? 0.45;
    g.fillStyle(WATER, 0.12 * pulse)
      .slice(w.x, w.y, w.radius, aim - spread, aim + spread, false)
      .fillPath();
    g.lineStyle(3, WATER, 0.9)
      .slice(w.x, w.y, w.radius, aim - spread, aim + spread, false)
      .strokePath();
    for (let i = -3; i <= 3; i++) {
      const a = aim + (spread * i) / 3.5,
        d = 70 + progress * 60;
      g.lineStyle(2, PEARL_GLOW, 0.9).strokeCircle(
        w.x + Math.cos(a) * d,
        w.y + Math.sin(a) * d,
        8,
      );
    }
    return true;
  }
  if (w.kind === "hightide") {
    drawHighTideWarning(g, state, progress, pulse, reduced);
    return true;
  }
  if (w.kind === "undertow") {
    if (!drawnAnew(state.raid!))
      whirlpool(g, w.x, w.y, w.radius, 0.35 + progress * 0.5, t, reduced);
    g.lineStyle(4, DANGER, 1).strokeCircle(w.x, w.y, w.radius);
    g.lineStyle(5, 0xffd1d6, 0.95)
      .beginPath()
      .arc(
        w.x,
        w.y,
        w.radius - 12,
        -Math.PI / 2,
        -Math.PI / 2 + progress * Math.PI * 2,
        false,
      )
      .strokePath();
    return true;
  }
  if (w.kind === "prison") {
    const target = state.players.find((p) => p.id === w.targetId && p.hp > 0);
    const x = target?.x ?? w.x,
      y = target?.y ?? w.y;
    g.lineStyle(3, PEARL_GLOW, 0.5 + progress * 0.5).strokeCircle(
      x,
      y - 10,
      30 + (1 - progress) * 40,
    );
    g.fillStyle(PEARL_GLOW, 0.08 + progress * 0.12).fillCircle(
      x,
      y - 10,
      30 + (1 - progress) * 40,
    );
    return true;
  }
  return false;
}

/**
 * A wave on its way in: a strip of dark water along the wall it comes from,
 * foam on its front, and arrows over the floor the way it will travel. Gold and
 * cream are the low wave, red the high one. The dark water lies under every color, which
 * alone is lost on sand.
 */
function drawWaveWarning(
  g: G,
  w: RaidWarning,
  progress: number,
  pulse: number,
  time: number,
) {
  const horizontal = w.tx !== w.x;
  const dir = horizontal ? Math.sign(w.tx - w.x) : Math.sign(w.ty - w.y);
  const color = w.high ? DANGER : LOW_WAVE,
    arrows = w.high ? DANGER : FOAM;
  const [reach, len] = horizontal ? [1600, 900] : [900, 1600];
  // How far along its way, and where along its front, to a spot on the floor.
  const from = (off: number) => (dir > 0 ? off : reach - off);
  const spot = (off: number, along: number): [number, number] =>
    horizontal ? [from(off), along] : [along, from(off)];
  const arrow = (off: number, along: number, wide: number) => {
    const tip = spot(off, along);
    for (const side of [-12, 12])
      g.lineBetween(...spot(off - 12, along + side), ...tip);
    // Its point whole, where the two strokes meet.
    g.fillCircle(...tip, wide / 2);
  };
  for (let k = 0; k < 6; k++) {
    const off = 70 + ((time * 120) % 140) + k * 140;
    const fade = 1 - k / 9;
    for (const [wide, tone, alpha] of [
      [11, DEEP, 0.9],
      [5.5, arrows, 1],
    ] as const) {
      g.lineStyle(wide, tone, alpha * fade).fillStyle(tone, alpha * fade);
      for (let s = -2; s <= 2; s++) arrow(off, len / 2 + s * (len / 5), wide);
    }
  }
  // Never as deep as the wave itself is.
  const band = 26 + progress * 40;
  const strip = (near: number, far: number, tone: number, alpha: number) => {
    const [x0, y0] = spot(near, 0),
      [x1, y1] = spot(far, len);
    g.fillStyle(tone, alpha).fillRect(
      Math.min(x0, x1),
      Math.min(y0, y1),
      Math.abs(x1 - x0),
      Math.abs(y1 - y0),
    );
  };
  strip(0, band, DEEP, 0.72);
  strip(0, band, color, (w.high ? 0.5 : 0.16) * pulse);
  strip(band - 10, band - 5, 0xffffff, 0.85);
  strip(band - 5, band, color, 1);
  waveIcon(g, ...spot(70, len / 2), !!w.high);
}

/** The low wave has an "up" arrow (jump it); the high one an island (stand on one). */
function waveIcon(g: G, x: number, y: number, high: boolean) {
  g.fillStyle(0x0c1b32, 0.92).fillCircle(x, y, 22);
  g.lineStyle(3, high ? DANGER : LOW_WAVE, 1).strokeCircle(x, y, 22);
  if (high) {
    g.fillStyle(0xe2c88f, 1).fillEllipse(x, y + 6, 26, 12);
    g.fillStyle(0x58a96a, 1).fillTriangle(
      x - 2,
      y + 2,
      x + 2,
      y - 12,
      x + 6,
      y + 2,
    );
  } else
    g.lineStyle(4, LOW_WAVE, 1)
      .lineBetween(x, y + 10, x, y - 10)
      .lineBetween(x - 8, y - 2, x, y - 10)
      .lineBetween(x + 8, y - 2, x, y - 10);
}
function whirlpool(
  g: G,
  x: number,
  y: number,
  radius: number,
  strength: number,
  t: number,
  reduced: boolean,
) {
  const spin = reduced ? 0 : t * 3,
    R = radius * 2.4;
  // A funnel of darker water, deepest at the centre (flattened for the floor).
  for (let i = 0; i < 6; i++) {
    const k = 1 - i / 6;
    g.fillStyle(0x062e44, 0.22 * strength).fillEllipse(
      x,
      y,
      R * 2 * k,
      R * 1.6 * k,
    );
  }
  // Spiral arms of foam winding in, thick in the middle of each arm.
  for (let arm = 0; arm < 6; arm++) {
    let px = 0,
      py = 0;
    for (let k = 0; k <= 12; k++) {
      const u = k / 12,
        a = spin + (arm * Math.PI) / 3 + u * 3.4,
        d = R * (1 - u * 0.92),
        qx = x + Math.cos(a) * d,
        qy = y + Math.sin(a) * d * 0.8;
      if (k > 0)
        g.lineStyle(
          2 + 5 * Math.sin(u * Math.PI) * (arm % 2 ? 0.6 : 1),
          0xe6fcfa,
          0.9 * strength * Math.sin(u * Math.PI),
        ).lineBetween(px, py, qx, qy);
      px = qx;
      py = qy;
    }
  }
  // Flecks of foam riding the current, and the bright eye of the funnel.
  for (let i = 0; i < 20; i++) {
    const u = (i * 0.137 + (reduced ? 0 : t * 0.25)) % 1,
      a = spin * 1.2 + i * 2.4 + u * 4,
      d = R * (1 - u * 0.9);
    g.fillStyle(0xffffff, 0.7 * strength * Math.sin(u * Math.PI)).fillCircle(
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.8,
      1.2 + 1.6 * (1 - u),
    );
  }
  g.lineStyle(3, 0xc8faff, 0.55 * strength)
    .beginPath()
    .arc(x, y, radius * 0.45, spin * 2, spin * 2 + 4.2, false)
    .strokePath();
}

/** What the bubbles and prisons were last frame, to pop the ones that went. */
const popMemory = new WeakMap<
  G,
  {
    seed: number;
    bubbles: Map<number, { x: number; y: number }>;
    prisons: Map<string, { x: number; y: number }>;
    pops: Pop[];
  }
>();
/** How wet the floor is while High Tide is on its way (0, dry, to 1). */
function tideSeeps(warnings: readonly RaidWarning[], time: number) {
  const w = warnings.find((w) => w.kind === "hightide");
  if (!w) return 0;
  const u = progressOf(w, time);
  // Blue at once (half way there the sand turns it gray), then deeper to the end.
  return Math.min(1, u / 0.05) * (0.8 + 0.2 * u);
}

/** Live attacks: waves, bubbles, the whirlpool and prisons. */
export function drawTideAttacks(g: G, state: Snapshot, reduced: boolean) {
  const r = state.raid!;
  const t = state.time;
  const anew = drawnAnew(state.raid!);
  for (const wave of r.waves ?? []) {
    if (wave.gaps) {
      drawBreakerWall(g, wave, t, reduced, !anew);
      continue;
    }
    if (anew) continue;
    const horizontal = wave.axis === "x";
    const h = wave.width;
    const crest = wave.high ? 0xffffff : 0xe6fbff;
    const body = wave.high ? 0x1d6f8a : 0x3fb3c9;
    if (horizontal) {
      g.fillStyle(body, 0.75).fillRect(wave.pos - h / 2, 36, h, 900 - 72);
      g.fillStyle(crest, 0.85).fillRect(
        wave.pos + (wave.dir > 0 ? h / 2 - 10 : -h / 2),
        36,
        10,
        900 - 72,
      );
      for (let y = 50; y < 860; y += 34)
        g.fillStyle(crest, 0.9).fillCircle(
          wave.pos + wave.dir * (h / 2),
          y + (reduced ? 0 : Math.sin(t * 9 + y) * 4),
          wave.high ? 9 : 6,
        );
    } else {
      g.fillStyle(body, 0.75).fillRect(36, wave.pos - h / 2, 1600 - 72, h);
      g.fillStyle(crest, 0.85).fillRect(
        36,
        wave.pos + (wave.dir > 0 ? h / 2 - 10 : -h / 2),
        1600 - 72,
        10,
      );
      for (let x = 50; x < 1560; x += 34)
        g.fillStyle(crest, 0.9).fillCircle(
          x + (reduced ? 0 : Math.sin(t * 9 + x) * 4),
          wave.pos + wave.dir * (h / 2),
          wave.high ? 9 : 6,
        );
    }
    // Painted water inside the band: a darker trough at its back, a glassy
    // strip just behind the crest, and lace foam between the crest's beads.
    {
      const front = wave.pos + wave.dir * (h / 2),
        back = wave.pos - wave.dir * (h / 2),
        len = horizontal ? 828 : 1528;
      const strip = (at: number, w: number, color: number, alpha: number) =>
        horizontal
          ? g.fillStyle(color, alpha).fillRect(at - w / 2, 36, w, len)
          : g.fillStyle(color, alpha).fillRect(36, at - w / 2, len, w);
      strip(back + wave.dir * 8, 14, 0x0a3550, 0.25);
      strip(front - wave.dir * 22, 6, 0xffffff, 0.28);
      for (let k = 0; k < len; k += 13) {
        const j = Math.sin(k * 12.9898) * 43758.5453,
          r = j - Math.floor(j),
          wob = reduced ? 0 : Math.sin(t * 7 + k) * 2;
        const off = front - wave.dir * (4 + r * 12) + wob,
          along = 36 + k + r * 6;
        g.fillStyle(0xffffff, 0.45 + 0.4 * r).fillCircle(
          horizontal ? off : along,
          horizontal ? along : off,
          1.2 + r * 2.4,
        );
      }
    }
    if (wave.high) {
      // Exact band edges in the danger colour.
      g.lineStyle(3, DANGER, 0.9);
      if (horizontal)
        g.lineBetween(wave.pos - h / 2, 36, wave.pos - h / 2, 864).lineBetween(
          wave.pos + h / 2,
          36,
          wave.pos + h / 2,
          864,
        );
      else
        g.lineBetween(36, wave.pos - h / 2, 1564, wave.pos - h / 2).lineBetween(
          36,
          wave.pos + h / 2,
          1564,
          wave.pos + h / 2,
        );
    }
  }
  // Pops: whatever bubble or prison went since last frame breaks with a splash.
  let mem = popMemory.get(g);
  if (!mem || mem.seed !== r.seed) {
    mem = { seed: r.seed, bubbles: new Map(), prisons: new Map(), pops: [] };
    popMemory.set(g, mem);
  }
  const nowBubbles = new Map(
    (r.bubbles ?? []).map((b) => [b.id, { x: b.x, y: b.y }]),
  );
  const nowPrisons = new Map(
    (r.prisons ?? []).map((q) => [q.playerId, { x: q.x, y: q.y - 12 }]),
  );
  if (state.phase === "playing" && !anew) {
    for (const [id, b] of mem.bubbles)
      if (!nowBubbles.has(id))
        popBubble(g, mem, b.x, b.y, TIDEWYRM.bubbles.radius, t, reduced);
    for (const [id, q] of mem.prisons)
      if (!nowPrisons.has(id)) popBubble(g, mem, q.x, q.y, 46, t, reduced);
  }
  mem.bubbles = nowBubbles;
  mem.prisons = nowPrisons;
  for (const b of anew ? [] : (r.bubbles ?? [])) {
    // the hit radius (20) holds; the soap film wobbles round it
    const wob = reduced ? 0 : Math.sin(t * 6 + b.id) * 0.06;
    soapBubble(g, b.x, b.y, TIDEWYRM.bubbles.radius, wob);
  }
  drawPops(g, mem, t);
  if (r.undertow && r.undertow.until > t) {
    if (!anew)
      whirlpool(
        g,
        r.undertow.x,
        r.undertow.y,
        r.undertow.radius,
        1,
        t,
        reduced,
      );
    g.lineStyle(4, DANGER, 1).strokeCircle(
      r.undertow.x,
      r.undertow.y,
      r.undertow.radius,
    );
  }
  for (const prison of r.prisons ?? []) {
    const left = Math.max(0, prison.until - t),
      total = Math.max(0.01, prison.until - prison.startedAt);
    const wobble = reduced ? 0 : Math.sin(t * 7) * 3;
    // the painted big bubble round the raider
    if (!anew)
      soapBubble(
        g,
        prison.x,
        prison.y - 12,
        46 + wobble,
        reduced ? 0 : Math.sin(t * 5) * 0.04,
        true,
      );
    // A bar for the mash (solo) and time left; teammates' hits are pips over
    // the name (battle/head-marks/).
    // In a story's phase a friend waits for you: no mashing out, no clock.
    if (r.story?.rescue) continue;
    g.fillStyle(0x0c1b32, 0.9).fillRect(prison.x - 36, prison.y + 40, 72, 7);
    g.fillStyle(0x7dffb0, 1).fillRect(
      prison.x - 36,
      prison.y + 40,
      72 * Math.min(1, prison.presses / TIDEWYRM.prison.presses),
      7,
    );
    g.lineStyle(3, DANGER, 0.9)
      .beginPath()
      .arc(
        prison.x,
        prison.y - 12,
        54,
        -Math.PI / 2,
        -Math.PI / 2 + (left / total) * Math.PI * 2,
        false,
      )
      .strokePath();
  }
}

/** Tidelotl: surfacing, stranded on an island, swimming under water, defeated. */
export function drawTidewyrm(
  g: G,
  state: Snapshot,
  reduced: boolean,
  clock: number,
): RaidBossCue[] {
  const r = state.raid!;
  const boss = state.players.find((p) => p.raidBoss);
  if (!boss) return [];
  let m = motions.get(g);
  if (
    !m ||
    m.seed !== r.seed ||
    state.time < m.serverTime ||
    (!!m.result && !r.result)
  ) {
    m = new TideMotion();
    m.seed = r.seed;
    m.hp = boss.hp;
    m.submerged = !!r.submerged;
    m.strands = r.strands ?? 0;
    m.phase = r.phase;
    motions.set(g, m);
  }
  const dt =
    state.phase === "paused"
      ? 0
      : Math.max(0, Math.min(0.05, clock - (m.clock ?? clock)));
  m.serverTime = state.time;
  m.clock = clock;
  m.time += dt;
  const cues: RaidBossCue[] = [];
  const live = state.phase === "playing";
  for (const w of r.warnings)
    if (!m.seen.has(w.id)) {
      m.seen.add(w.id);
      cues.push("roar");
    }
  if (m.seen.size > 200) m.seen = new Set(r.warnings.map((w) => w.id));
  if (m.submerged && !r.submerged && live) {
    m.surfacedAt = m.time;
    cues.push("slam");
    m.splash(boss.x, boss.y, 26, reduced);
    if (!reduced)
      fxFor(g.scene).burst({
        x: boss.x,
        y: boss.y,
        count: 18,
        kind: "drop",
        color: [0xe6fbff, 0x9fe8f4],
        speed: [60, 190],
        up: [160, 320],
        life: [0.5, 0.9],
        size: [2, 4],
        grav: 700,
      });
  }
  if (!m.submerged && r.submerged && live) {
    m.splash(boss.x, boss.y, 12, reduced);
    m.divedAt = m.time;
  }
  if ((r.strands ?? 0) > m.strands) cues.push("crash");
  if (boss.hp < m.hp && boss.hp > 0) {
    cues.push(
      r.exposedUntil > state.time || r.staggerUntil > state.time
        ? "core"
        : "chip",
    );
  }
  if (r.phase > m.phase && live) {
    cues.push("awaken");
    m.roarAt = m.time;
  }
  for (const island of r.islands ?? [])
    if (island.sunk && !m.sinking.has(island.x * 7 + island.y)) {
      m.sinking.set(island.x * 7 + island.y, m.time);
      m.splash(island.x, island.y, 18, reduced);
    } else if (!island.sunk) m.sinking.delete(island.x * 7 + island.y);
  // A story's Keeper isn't beaten down: it is let out, and stays with you.
  const dead = r.result === "victory" && !r.story?.rescue;
  if (dead && m.deathAt < 0) {
    m.deathAt = m.time;
    cues.push("fall");
    m.splash(boss.x, boss.y, 30, reduced);
  }
  m.submerged = !!r.submerged;
  m.strands = r.strands ?? 0;
  m.hp = boss.hp;
  m.phase = r.phase;
  m.result = r.result;

  const life = bossLife(g, state, boss, clock, reduced);
  const t = m.time;
  const motion = reduced ? 0 : 1;
  // Water drops from splashes.
  m.drops = m.drops.filter((d) => (d.age += dt) < d.life);
  const paintDrops = () => {
    for (const d of m!.drops) {
      const x = d.x + d.vx * d.age,
        y = d.y + d.vy * d.age + 380 * d.age * d.age;
      const a = 0.9 * (1 - d.age / d.life);
      g.fillStyle(0x96e1f0, a).fillCircle(x, y, d.size);
      g.fillStyle(0xebfcff, a).fillCircle(
        x - d.size * 0.15,
        y - d.size * 0.15,
        d.size * 0.7,
      );
      if (d.size > 2)
        g.fillStyle(0xffffff, a).fillCircle(
          x - d.size * 0.35,
          y - d.size * 0.4,
          d.size * 0.3,
        );
    }
    // The crown of water thrown up as it surfaces (half a second).
    const ca = t - m!.surfacedAt;
    if (ca >= 0 && ca < 0.55 && !reduced && !drawnAnew(r)) {
      const u = ca / 0.55,
        grow = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5),
        fade = 1 - u * u;
      for (let i = 0; i < 13; i++) {
        const f = i / 12,
          sx = boss.x - 62 + f * 124,
          h = (46 + Math.sin(f * Math.PI) * 52) * grow,
          lean = (sx - boss.x) * 0.4,
          w = 6;
        g.fillStyle(0xaaeef8, 0.8 * fade).fillTriangle(
          sx - w,
          boss.y + 4,
          sx + lean,
          boss.y + 4 - h,
          sx + w,
          boss.y + 4,
        );
        g.fillStyle(0xffffff, 0.85 * fade).fillCircle(
          sx + lean * 1.1,
          boss.y - h - 4,
          2.4,
        );
      }
      g.lineStyle(4, 0xffffff, 0.7 * fade).strokeEllipse(
        boss.x,
        boss.y + 4,
        130 + 60 * u,
        groundHeight(130 + 60 * u),
      );
    }
  };
  // Diving: for a moment it is still drawn, sinking as the water closes over
  // it. The redesign's shape below comes in as it goes, and leaves as it comes
  // up; with Reduce motion it fades where it is.
  const design = bossRedesignOf("tidewyrm"),
    redesigned = !!design,
    still = reduced && redesigned,
    diving =
      r.submerged && !dead && (!reduced || still)
        ? Math.max(0, t - m.divedAt - (design?.readies ?? 0)) / DIVE_SECONDS
        : 1,
    rise = Math.min(1, (t - m.surfacedAt) / 0.35);
  // Its dive's own marker already shows where it cuts the water.
  const tip = r.warnings.some((w) => w.kind === "dive")
    ? null
    : bossRedesignOf("tidewyrm")?.tip;
  if (r.submerged && !dead && diving >= 1) {
    paintSwimming(g, boss, t, 1, reduced, tip);
    paintDrops();
    return cues;
  }
  if (redesigned && !dead) {
    const below = r.submerged ? diving : 1 - rise;
    if (below > 0) paintSwimming(g, boss, t, ease(below), reduced, tip);
  }
  const stranded =
    r.exposedUntil > state.time &&
    !!(r.islands ?? []).some(
      (i) => !i.sunk && Math.hypot(boss.x - i.x, boss.y - i.y) < i.radius,
    );
  const stagger = r.staggerUntil > state.time;
  const { hurt } = life;
  const fall = dead ? tidelotlFalls(t - m.deathAt, reduced, still) : undefined;
  // The attack being wound up (its warning) and the last one cast.
  const wind = r.warnings.find(
    (w) =>
      (!w.casterId || w.casterId === boss.id) &&
      w.at >= state.time &&
      (w.startedAt ?? w.at - 1.5) <= state.time,
  );
  const cast = life.action.casts[life.action.casts.length - 1];
  const islands = (r.islands ?? []).filter((i) => !i.sunk && !i.gone);
  // Left on the sand (story chapter 2): once it is out of what sea there was.
  const dry = highAndDry(r) && rise >= 1;
  const head = paintTidelotl(g, {
    x: boss.x + Math.sin(hurt * Math.PI * 3) * hurt * 6 * motion,
    y: boss.y + 12,
    angle: life.angle,
    clock: t,
    phase: r.phase,
    reduced,
    gilded: !!r.gilded,
    windKind: wind?.kind,
    windup: life.windup,
    castKind: cast?.kind,
    castAge: cast?.age ?? 99,
    stranded,
    beached: dry && r.story?.rescue?.islandAt === undefined,
    size: r.story?.rescue ? RESCUE_SIZE : 1,
    stagger,
    hurt,
    hurtFace: life.hurtFace,
    dead,
    rise: still ? 1 : rise,
    dive: r.submerged && !still ? diving : 0,
    underAge: r.submerged ? t - m.divedAt : undefined,
    upAge: t - m.surfacedAt,
    seen:
      fall?.seen ?? (still ? ease(r.submerged ? 1 - diving : rise) : undefined),
    deathSink: fall?.sink ?? 0,
    roarAge: t - m.roarAt,
    look: r.variant === "ascendant" ? "ascendant" : "raid",
    // Water everywhere but the islands' sand.
    wet: (x, y) =>
      !dry && !islands.some((i) => Math.hypot(x - i.x, y - i.y) < i.radius),
  });
  if (head) {
    noteTidelotl(g.scene, {
      mouth: head.mouth,
      muzzles: head.muzzles,
      head: head.head,
      away: FACING[head.facing].v > SIDE_VIEW,
    });
    // Ascendant Tidelotl's own aura: abyssal light and rising motes.
    if (r.variant === "ascendant" && !dead)
      paintAscendantTideAura(g, boss.x, boss.y, head.top, t, r.phase, reduced);
    if (stagger && !stranded)
      for (let i = 0; i < 3; i++) {
        const a = t * 4 + (i * Math.PI * 2) / 3;
        g.fillStyle(0xfff1a0, 1).fillCircle(
          head.top.x + Math.cos(a) * 40,
          head.top.y - 8 + Math.sin(a) * 9,
          4,
        );
      }
    if (stranded && !dead)
      for (let i = 0; i < 4; i++) {
        const a = t * 4 + (i * Math.PI * 2) / 4;
        g.fillStyle(0xfff1a0, 1).fillCircle(
          head.top.x + Math.cos(a) * 36,
          head.top.y - 4 + Math.sin(a) * 9,
          3.5,
        );
      }
    if (dead)
      for (let i = 0; i < 4; i++) {
        const p = reduced ? i / 4 : (t * 0.6 + i / 4) % 1;
        g.lineStyle(2, PEARL_GLOW, (1 - p) * (fall?.seen ?? 1)).strokeCircle(
          head.pearl.x + i * 8 - 12,
          boss.y + 20 - p * 70,
          4 + p * 6,
        );
      }
  }
  paintDrops();
  return cues;
}
