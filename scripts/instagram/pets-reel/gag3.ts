/**
 * Gag 3, the lily pond (story.ts G3): Terradon by the water; its Sandy
 * Shellkin plods to the edge and sniffs; one of the Plaza's ducks paddles up
 * with a quack and the Shellkin tucks into its shell (the pets' own tuck);
 * Terradon looks round for it, one way then the other; the shell peeks out
 * (the tuck's own end) and Terradon laughs. The pond is the Plaza's own:
 * its painted water, lily pads and duck (plaza/painted).
 */
import { PLAZA_POND } from "../../../packages/shared/src/plaza";
import { ease, lerp, type G } from "../christmas-reel/kit";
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

const VIEW: View = { x: 2170, y: 1322, scale: 6.4 };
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

export async function makeGag3() {
  const [plaza, terradon, terradonFront, shell] = await Promise.all([
    makePlaza(),
    filmRig("terradon", "left", ["normal", "happy", "focus", "hurt"]),
    filmRig("terradon", "down", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-shellkin-sandy", 5),
  ]);
  const water = await plaza.sprite("pond-water:220:118");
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
  /** The duck: up under its nose, off out of the picture, back for more. */
  // (Under its nose on open water, clear of the lily pad at 2240, 1390.)
  const NOSE = { x: 2215, y: 1362 },
    AWAY = { x: 2305, y: 1415 };
  const duck = (t: number) => {
    let k: number, left: boolean;
    if (t < G3.tuck + 0.15) {
      k = ease(t, 0, G3.quack);
      left = true;
    } else if (t < G3.back) {
      k = 1 - ease(t, G3.tuck + 0.15, G3.tuck + 0.95);
      left = false;
    } else {
      k = ease(t, G3.back, G3.quack2);
      left = true;
    }
    return {
      x: lerp(AWAY.x, NOSE.x, k),
      y: lerp(AWAY.y, NOSE.y, k) + 2 * Math.sin(t * 4),
      right: !left,
    };
  };

  return {
    length: G3.end,
    frame(g: G, t: number) {
      plaza.ground(g, VIEW);
      // The water: its painted picture, lily pads bobbing, ripples drifting.
      const { x, y, rx, ry } = PLAZA_POND;
      plaza.put(g, VIEW, water, x, y);
      const c0 = toFilm(VIEW, x, y);
      g.save();
      g.beginPath();
      g.ellipse(c0.x, c0.y, rx * VIEW.scale, ry * VIEW.scale, 0, 0, 7);
      g.clip();
      g.strokeStyle = "rgba(255,255,255,.3)";
      g.lineWidth = 1.5 * VIEW.scale;
      g.lineCap = "round";
      g.beginPath();
      for (let i = 0; i < 18; i++) {
        const yy = y - ry + 16 + ((i * 37) % (ry * 2 - 30)),
          xx = x - rx + ((i * 97 + t * (8 + (i % 3) * 3)) % (rx * 2)),
          w = 14 + (i % 4) * 6;
        const a = toFilm(VIEW, xx - w, yy),
          m = toFilm(VIEW, xx, yy - 3 - Math.sin(t * 1.5 + i) * 1.5),
          b = toFilm(VIEW, xx + w, yy);
        g.moveTo(a.x, a.y);
        g.quadraticCurveTo(m.x, m.y, b.x, b.y);
      }
      g.stroke();
      LILIES.forEach(([px, py], i) =>
        plaza.put(
          g,
          VIEW,
          lilies[i],
          x + px,
          y + py + Math.sin(t * 1.2 + i) * 1.5,
        ),
      );
      const d = duck(t);
      // One duck: its picture faces right, mirrored while it paddles left.
      if (!d.right) {
        const f = toFilm(VIEW, d.x, d.y);
        g.save();
        g.translate(f.x, 0);
        g.scale(-1, 1);
        g.translate(-f.x, 0);
        plaza.put(g, VIEW, duckL, d.x, d.y);
        g.restore();
      } else plaza.put(g, VIEW, duckL, d.x, d.y);
      g.restore();
      // A ring on the water round the duck at each quack.
      for (const at of [G3.quack, G3.quack2]) {
        const ring = (t - at) / 0.6;
        if (ring <= 0 || ring >= 1) continue;
        const p = toFilm(VIEW, NOSE.x + 4, NOSE.y + 4);
        g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ring)})`;
        g.lineWidth = 6;
        g.beginPath();
        g.ellipse(p.x, p.y, 60 + 160 * ring, 22 + 60 * ring, 0, 0, 7);
        g.stroke();
      }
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
