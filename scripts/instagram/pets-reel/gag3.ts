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

const VIEW: View = { x: 2178, y: 1390, scale: 4.6 };
const CHAMP = 600;
const PET = 380;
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

  // Both on the pond's far (north) bank, the water toward the camera:
  // Terradon on the rim, the Shellkin plods from beside it to the stones.
  const feet = (wx: number, wy: number) => toFilm(VIEW, wx, wy);
  const cAt = feet(2122, 1320);
  const champAt = { x: cAt.x, y: cAt.y, size: CHAMP };
  const s0 = feet(2185, 1318),
    s1 = feet(2235, 1324);
  const shellX = (t: number) => lerp(s0.x, s1.x, ease(t, 0, G3.sniff));
  const shellY = (t: number) => lerp(s0.y, s1.y, ease(t, 0, G3.sniff));

  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    // It looks round for its pet: away to the left (0.5 s), front on
    // (0.45 s), then back to the shell, which peeks out.
    const away = t >= G3.look && t < G3.look + 0.5;
    const front = t >= G3.look + 0.5 && t < G3.look + 0.95;
    if (away || front) p.head = 0.12;
    hop(p, t, [G3.laugh + 0.05, G3.laugh + 0.45], 12, 0.32);
    p.mood = t >= G3.laugh ? "happy" : "normal";
    return {
      rig: front ? terradonFront : terradon,
      pose: p,
      at: { ...champAt, flip: !front && !away },
    };
  };
  const cue = (t: number): PetCue => {
    const walking = t < G3.sniff;
    const sniff = t >= G3.sniff && t < G3.tuck;
    const tuck = t >= G3.tuck && t < G3.tuck + 1.8;
    return {
      speed: walking ? 0.9 : 0,
      flip: true,
      view: walking || sniff ? "side" : "front",
      trick: sniff
        ? "sniff"
        : tuck
          ? "tuck"
          : t >= G3.tuck + 1.8
            ? "love"
            : null,
      trickP: sniff
        ? (t - G3.sniff) / 2
        : tuck
          ? (t - G3.tuck) / 1.8
          : (t - G3.tuck - 1.8) / 1.4,
    };
  };
  /** The duck: paddles up toward the Shellkin, then turns and paddles off. */
  const duck = (t: number) => {
    // From the near water up toward the Shellkin, then back off the way it came.
    const back = t > G3.tuck + 0.25;
    const k = back
      ? 1 - ease(t, G3.tuck + 0.25, G3.end + 0.6)
      : ease(t, 0, G3.quack);
    // (It stops on open water, clear of the lily pad at 2240, 1390.)
    const x = lerp(2330, 2190, k);
    const y = lerp(1560, 1405, k) + 2 * Math.sin(t * 4);
    return { x, y, right: back };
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
      // A ring on the water where the duck quacks.
      const ring = (t - G3.quack) / 0.6;
      if (ring > 0 && ring < 1) {
        const p = toFilm(VIEW, 2195, 1408);
        g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ring)})`;
        g.lineWidth = 5;
        g.beginPath();
        g.ellipse(p.x, p.y, 40 + 120 * ring, 16 + 46 * ring, 0, 0, 7);
        g.stroke();
      }
      const c = champ(t);
      const sx = shellX(t),
        sy = shellY(t);
      roundShadow(g, sx, sy + 2, PET * 0.32);
      shell.draw(g, t, cue, sx, sy, PET);
      friendShadow(g, { at: c.at, pose: c.pose } as never);
      drawFilmRig(g, c.rig, c.pose, c.at);
    },
  };
}
