import type { Zone } from "@arena/shared";
import type Phaser from "phaser";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, hash, shotOn, type G } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { edgeLeft } from "../../ultimate-fx/floor-edge";
import { SQ, leaf, onRing } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { GREEN, mossOf } from "./moss";
import { sheds } from "./sheds";

/**
 * Sloth Time: a bubble of clear amber sap. Its thick rim lies on the real
 * reach, a thread of honey winds slowly over its floor, and leaves hang in it,
 * hardly falling. Everything inside stays plain to see.
 */
interface SapTones {
  ink: number;
  deep: number;
  sap: number;
  shine: number;
}
const sapOf = (color: number): SapTones => ({
  ink: 0x6a3a0c,
  deep: mixColour(0xc97a1e, color, 0.2),
  sap: mixColour(0xf6b23c, color, 0.28),
  shine: 0xfff0c0,
});
/** Poured out to its reach in this long (s). */
const POURS = 0.16;
const LEAVES = 6;

/** The rim: a thick bead of sap, fuller in places, its outer edge at `r`. */
function rim(fx: Fx, z: Zone, r: number, tones: SapTones, alpha: number) {
  const g = fx.floorSolid,
    n = 56,
    band = (outer: number, inner: (i: number) => number) => {
      const line = (at: (i: number) => number) =>
        Array.from({ length: n + 1 }, (_, i) =>
          onRing(z.x, z.y, at(i), (i * TAU) / n),
        );
      return [...line(() => outer), ...line(inner).reverse()];
    },
    // Beads: smooth all the way round, whole ones in a circle.
    wide = (i: number) => {
      const a = (i * TAU) / n;
      return 7 + 2 * Math.sin(a * 5 + z.id) + 1.4 * Math.sin(a * 8 - 1);
    };
  g.fillStyle(tones.ink, 0.85 * alpha).fillPoints(
    band(r + 1, (i) => r - wide(i) - 2),
    true,
  );
  g.fillStyle(tones.deep, alpha).fillPoints(
    band(r - 1, (i) => r - wide(i)),
    true,
  );
  g.fillStyle(tones.sap, alpha).fillPoints(
    band(r - 2, (i) => r - wide(i) * 0.62),
    true,
  );
  // The light on it, from the upper left.
  g.lineStyle(1.8, tones.shine, 0.85 * alpha).strokePoints(
    Array.from({ length: 13 }, (_, i) =>
      onRing(z.x, z.y, r - 3.4, Math.PI * 1.02 + (i * 0.95) / 12),
    ),
    false,
  );
}

function bubble(
  fx: Fx,
  z: Zone,
  age: number,
  tones: SapTones,
  now: number,
  alpha: number,
) {
  const grown = fx.reduced ? 1 : 0.35 + 0.65 * pop(clamp01(age / POURS)),
    r = z.radius * Math.min(1, grown),
    seen = alpha * smoothstep(0, 0.06, age);
  fx.floorSolid
    .fillStyle(tones.sap, 0.2 * seen)
    .fillEllipse(z.x, z.y, r * 2, r * 2 * SQ, 56);
  // The thread of honey, winding inward.
  const turn = fx.reduced ? 0 : age * 0.5;
  fx.floorSolid.lineStyle(3, tones.deep, 0.42 * seen).strokePoints(
    Array.from({ length: 44 }, (_, i) =>
      onRing(
        z.x,
        z.y,
        r * (0.1 + (0.72 * i) / 43),
        (i / 43) * TAU * 1.9 + turn,
      ),
    ),
    false,
  );
  rim(fx, z, r, tones, seen);
  // The bubble over it: a round skin and its shines, nothing across its middle.
  const skin = (from: number, to: number, size: number, n: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (from + ((to - from) * i) / n);
      return {
        x: z.x + Math.cos(a) * r * size,
        y: z.y + Math.sin(a) * r * size,
      };
    });
  fx.solid
    .lineStyle(2.2, tones.sap, 0.7 * seen)
    .strokePoints(skin(1, 2, 0.995, 28), false);
  /** A shine: thin at both ends, thickest in its middle. */
  const shine = (from: number, to: number, thick: number) => {
    const inner = skin(from, to, 0.95, 12).map((p, i) => {
      const w = 1 - (thick * Math.sin((i / 12) * Math.PI)) / (r * 0.95);
      return { x: z.x + (p.x - z.x) * w, y: z.y + (p.y - z.y) * w };
    });
    fx.solid
      .fillStyle(tones.shine, 0.75 * seen)
      .fillPoints([...skin(from, to, 0.95, 12), ...inner.reverse()], true);
  };
  shine(1.14, 1.36, 7);
  shine(1.39, 1.43, 5);
  if (fx.lavish) shine(1.7, 1.84, 4);
  const moss = mossOf(z.color);
  // Leaves that hang where time is thick, rocking as they hardly fall.
  for (let i = 0; i < (fx.lavish ? LEAVES : 3); i++) {
    const a = (i * TAU) / LEAVES + z.id,
      p = onRing(z.x, z.y, r * (0.5 + 0.32 * hash(i * 3 + z.id)), a),
      rock = fx.reduced ? 0 : Math.sin(now / 900 + i * 2) * 0.5,
      high = 34 - (fx.reduced ? 0 : age * 5) + 12 * hash(i * 7),
      way = a + rock,
      dx = Math.cos(way) * 8,
      dy = Math.sin(way) * 4 + 2,
      at = { x: p.x + rock * 5, y: p.y - high };
    fx.floorSolid.fillStyle(0x17132b, 0.16 * seen).fillEllipse(p.x, p.y, 12, 6);
    leaf(
      fx.solid,
      { x: at.x - dx * 1.2, y: at.y - dy * 1.2 },
      { x: at.x + dx * 1.25, y: at.y + dy * 1.25 },
      5.4,
      GREEN.ink,
      0.9 * seen,
      0.3,
    );
    leaf(
      fx.solid,
      { x: at.x - dx, y: at.y - dy },
      { x: at.x + dx, y: at.y + dy },
      3.8,
      i % 2 ? moss.leaf : moss.lit,
      seen,
      0.2,
    );
  }
}

/** The server's end isn't a last frame: the sap goes once nobody draws it. */
const bubbles = drawnMemory<Zone, { age: number }>(
  (z) => `sloth-time ${z.id}`,
  () => ({ age: 0 }),
  (scene: Phaser.Scene, z, kept) => {
    const fx = fxFor(scene),
      tones = sapOf(z.color);
    shotOn(scene)(180, (k) => {
      const t = k * 0.18;
      bubble(fx, z, kept.age + t, tones, fx.time, edgeLeft(t));
    });
  },
);

function warps(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    kept = bubbles.of(g.scene, z);
  kept.age = progress * (z.ability.duration || 1);
  bubble(fx, z, kept.age, sapOf(z.color), now, 1);
}

/** Drops of sap off its claws. */
const drips = sheds((color) => {
  const tones = sapOf(color);
  return (g, x, y, r, _i, alpha) => {
    g.fillStyle(tones.ink, alpha).fillCircle(x, y, r + 1.4);
    g.fillStyle(tones.sap, alpha).fillCircle(x, y, r);
    g.fillStyle(tones.shine, alpha).fillCircle(
      x - r * 0.3,
      y - r * 0.35,
      r * 0.3,
    );
  };
});

export const slothTime: MoveFx = { cast: drips, zone: warps };
