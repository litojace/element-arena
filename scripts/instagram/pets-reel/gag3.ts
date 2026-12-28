/**
 * Gag 3, the lily pond (story.ts G3): Terradon by the water; its Sandy
 * Shellkin plods to the edge and sniffs; one of the Plaza's ducks paddles by
 * with a quack and the Shellkin tucks into its shell (the pets' own tuck);
 * Terradon looks round for it, one way then the other; the shell peeks out
 * (the tuck's own end) and Terradon laughs. The pond is the Plaza's own:
 * its own water, lily pads and duck, as the game draws them.
 */
import { PLAZA_POND } from "../../../packages/shared/src/plaza";
import {
  createPlazaWater,
  FLAT,
} from "../../../apps/client/src/plaza/plaza-water";
import {
  drawRings,
  drawWake,
} from "../../../apps/client/src/water/water-marks";
import { waterPicturesReady } from "../../../apps/client/src/water/water-pictures";
import { ease, H, lerp, W, type G } from "../christmas-reel/kit";
import { hop } from "../christmas-reel/cast";
import {
  drawFilmRig,
  filmPose,
  filmRig,
  type FilmPose,
} from "../christmas-reel/rig";
import { friendShadow, roundShadow } from "../christmas-reel/shadows";
import { makePet, type PetCue } from "./pet";
import { makePlaza, toFilm, type View } from "./plaza";
import { G3 } from "./story";

const VIEW: View = { x: 2170, y: 1326, scale: 6.4 };
const CHAMP = 680;
const PET = 480;
/** The Plaza's lily pads round the pond's middle: x, y, radius (plaza-scene.ts LILIES). */
const LILIES: [number, number, number][] = [
  [-110, -55, 22],
  [100, 40, 18],
  [30, -60, 16],
  [-60, 55, 20],
  [140, -20, 13],
];

/** Nobody fishes here: the bobber is out of the picture and never out. */
const NO_BOBBER = { x: PLAZA_POND.x, y: PLAZA_POND.y, r: 62, out: false };

export async function makeGag3() {
  const [plaza, terradon, terradonFront, shell] = await Promise.all([
    makePlaza(),
    filmRig("terradon", "left", ["normal", "happy", "focus", "hurt"]),
    filmRig("terradon", "down", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-shellkin-sandy", 5),
  ]);
  const water = await plaza.sprite("pond-water:220:118");
  await waterPicturesReady();
  const pond = createPlazaWater(PLAZA_POND, (q) =>
    q.drawImage(
      water.im,
      PLAZA_POND.x - water.s.ax,
      PLAZA_POND.y - water.s.ay,
      water.s.w,
      water.s.h,
    ),
  );
  const lilies = await Promise.all(
    LILIES.map(([, , r], i) => plaza.sprite(`lily:${r}:${i % 2 === 0}`)),
  );
  const duckL = await plaza.sprite("duck3:false");

  // Close on the pond's far (north) bank, the water toward the camera:
  // Terradon on the rim, the Shellkin plods from beside it to the stones.
  const feet = (wx: number, wy: number) => toFilm(VIEW, wx, wy);
  const cAt = feet(2120, 1320);
  const champAt = { x: cAt.x, y: cAt.y, size: CHAMP };
  const s0 = feet(2173, 1318),
    s1 = feet(2182, 1323),
    s2 = feet(2177, 1321);
  /** Plods to the edge, then flinches back from the quack with a hop. */
  const shellX = (t: number) =>
    lerp(
      lerp(s0.x, s1.x, ease(t, 0, G3.sniff)),
      s2.x,
      ease(t, G3.tuck, G3.tuck + 0.22),
    );
  const shellY = (t: number) =>
    lerp(
      lerp(s0.y, s1.y, ease(t, 0, G3.sniff)),
      s2.y,
      ease(t, G3.tuck, G3.tuck + 0.22),
    );
  const shellHop = (t: number) => {
    const u = (t - G3.tuck) / 0.26;
    return u > 0 && u < 1 ? 70 * 4 * u * (1 - u) : 0;
  };

  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    // It jumps at the quack too.
    hop(p, t, [G3.tuck + 0.03], 20, 0.34);
    // It looks round for its pet: away to the left, then front on, then
    // back to the shell as it peeks out.
    const away = t >= G3.look && t < G3.look + 0.38;
    const front = t >= G3.look + 0.38 && t < G3.peek;
    if (away || front) p.head = 0.12;
    hop(p, t, [G3.laugh + 0.03, G3.laugh + 0.3], 10, 0.26);
    p.mood =
      t >= G3.laugh
        ? "happy"
        : t >= G3.tuck && t < G3.tuck + 0.35
          ? "hurt"
          : "normal";
    return {
      rig: front ? terradonFront : terradon,
      pose: p,
      at: { ...champAt, flip: !front && !away },
    };
  };
  const cue = (t: number): PetCue => {
    const side = { speed: 0, flip: true, view: "side" as const };
    if (t < G3.sniff) return { ...side, speed: 0.9, trick: null, trickP: 0 };
    if (t < G3.tuck)
      return { ...side, trick: "sniff", trickP: (t - G3.sniff) / 2 };
    // In its shell, the tuck played a little quicker, ending in its peek.
    if (t < G3.peek)
      return {
        ...side,
        view: "front",
        trick: "tuck",
        trickP: (t - G3.tuck) / (G3.peek - G3.tuck),
      };
    if (t < G3.tuck2) return { ...side, view: "front", trick: null, trickP: 0 };
    return {
      ...side,
      view: "front",
      trick: "tuck",
      trickP: Math.min(0.5, (t - G3.tuck2) / 1.8),
    };
  };
  /** The duck swims one way, from right to left, and never leaves the
   * picture (owner, 28 Dec: it swam off a bit too fast): it glides up under
   * the Shellkin's nose, quacks, paddles calmly on and quacks again right in
   * front of its shell. Clear of the lily pads at 2100, 1395 and 2240, 1390. */
  const FROM = 2231,
    NOSE = 2218,
    SHELL = 2188;
  const duck = (t: number) => {
    // Gliding in, slower and slower; then off again and to rest, both eased.
    const k = Math.min(1, t / G3.quack);
    return {
      x:
        FROM +
        (NOSE - FROM) * (1 - (1 - k) ** 2) +
        (SHELL - NOSE) * ease(t, G3.paddle, G3.quack2 + 0.1),
      y: 1362 + 2 * ease(t, G3.paddle, G3.quack2),
    };
  };

  return {
    length: G3.end,
    frame(g: G, t: number) {
      plaza.ground(g, VIEW);
      // The water is the game's own (plaza/plaza-water.ts), laid as
      // plaza-scene.ts drawPond lays it (the reeds by the bank are left out:
      // they would hide the Shellkin). The duck's wake fades as it stops.
      const { x, y, rx, ry } = PLAZA_POND,
        wet = { time: t + 3, low: false, calm: false, night: 0 },
        lift = (px: number, py: number) => pond.lift(px, py, wet);
      const world = (draw: (q: CanvasRenderingContext2D) => void) => {
        const q = g as CanvasRenderingContext2D;
        q.save();
        q.translate(W / 2, H / 2);
        q.scale(VIEW.scale, VIEW.scale);
        q.translate(-VIEW.x, -VIEW.y);
        draw(q);
        q.restore();
      };
      const inPond = (q: CanvasRenderingContext2D) => {
        q.beginPath();
        q.ellipse(x, y, rx, ry, 0, 0, 7);
        q.clip();
      };
      const d = duck(t);
      world((q) => pond.draw(q, wet, [], NO_BOBBER));
      world((q) => {
        // Rings spread from the duck at each quack and as it paddles off.
        inPond(q);
        for (const [at, size] of [
          [G3.quack, 46],
          [G3.paddle, 34],
          [G3.quack2, 46],
        ]) {
          const ring = (t - at) / 1.6,
            from = duck(at);
          if (ring > 0 && ring < 1)
            drawRings(q, "day", from.x, from.y + 3, 6, size, FLAT, ring, 0.95);
        }
      });
      LILIES.forEach(([px, py], i) =>
        plaza.put(g, VIEW, lilies[i], x + px, y + py + lift(x + px, y + py)),
      );
      world((q) => pond.sun(q, wet));
      const next = duck(t + 0.04),
        pace = Math.hypot(next.x - d.x, next.y - d.y) / 0.04,
        floats = d.y + lift(d.x, d.y) * 0.6;
      world((q) => {
        inPond(q);
        const way = Math.PI,
          strong = 0.85 * Math.min(1, pace / 24);
        if (strong > 0.02)
          drawWake(
            q,
            "day",
            d.x + Math.cos(way) * 14,
            d.y,
            way,
            92,
            FLAT * 1.5,
            strong,
          );
      });
      // Its picture faces right: mirrored, it swims left.
      const f = toFilm(VIEW, d.x, floats);
      g.save();
      g.translate(f.x, 0);
      g.scale(-1, 1);
      g.translate(-f.x, 0);
      plaza.put(g, VIEW, duckL, d.x, floats);
      g.restore();
      const c = champ(t);
      const sx = shellX(t),
        sy = shellY(t);
      roundShadow(g, sx, sy + 2, PET * 0.32);
      shell.draw(g, t, cue, sx, sy, PET, { hop: shellHop(t) });
      friendShadow(g, { at: c.at, pose: c.pose } as never);
      drawFilmRig(g, c.rig, c.pose, c.at);
    },
  };
}
