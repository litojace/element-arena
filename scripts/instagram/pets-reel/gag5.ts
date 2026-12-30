/**
 * Gag 5, a bounce pad (story.ts G5): Tidefin steps on the Plaza's west pad
 * and is thrown up as the game throws you (PLAZA.pad: 1.15 s, 160 high),
 * drifting west; its Snowball Quillpup watches it go, then sniffs about for
 * it, facing away; Tidefin lands right behind it; the pup jumps and curls
 * up, turns, shakes it off, then trots onto the pad and bounces itself while
 * Tidefin cheers.
 */
import { PLAZA, PLAZA_PADS } from "../../../packages/shared/src/plaza";
import { ease, lerp, type G } from "../christmas-reel/kit";
import { hop } from "../christmas-reel/cast";
import {
  drawFilmRig,
  filmPose,
  filmRig,
  type FilmPose,
} from "../christmas-reel/rig";
import { roundShadow } from "./shadows";
import { makePet, type PetCue } from "./pet";
import { makePlaza, toFilm, type View } from "./plaza";
import { G5 } from "./story";

const [PX, PY] = PLAZA_PADS[0];
export const VIEW: View = { x: PX - 18, y: PY - 76, scale: 3.8 };
const CHAMP = 520;
const PET = 350;
/** A throw's flight as the game flies it: up and down in PLAZA.pad.seconds. */
const FLY = PLAZA.pad.seconds;
const arc = (t: number, t0: number, len: number) => {
  const u = (t - t0) / len;
  return u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u);
};

export async function makeGag5() {
  const [plaza, tidefin, pup] = await Promise.all([
    makePlaza(),
    filmRig("tidefin", "down", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-quillpup-snowball", 23),
  ]);
  const pad = toFilm(VIEW, PX, PY);
  const landX = toFilm(VIEW, PX - 80, PY).x;
  const pupHome = toFilm(VIEW, PX + 88, PY + 6);
  // Where the pup bounces: on the pad, a little right of its middle, clear of Tidefin's gills.
  const pupPad = toFilm(VIEW, PX + 8, PY);
  const rise = PLAZA.pad.height * VIEW.scale;

  const champAt = (t: number) => {
    const k = ease(t, G5.launch, G5.launch + FLY);
    return {
      x: lerp(pad.x, landX, k),
      y: pad.y - rise * arc(t, G5.launch, FLY),
    };
  };
  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    const at = champAt(t);
    const flying = t > G5.launch && t < G5.launch + FLY;
    // Arms up in the air; a crouch before and a squash on landing.
    const air = flying ? 1 - Math.abs(2 * ((t - G5.launch) / FLY) - 1) : 0;
    p.armL = lerp(p.armL, 2.4, Math.min(1, air * 3));
    p.armR = lerp(p.armR, -2.4, Math.min(1, air * 3));
    hop(p, t, [G5.launch - 0.02, G5.launch + FLY - 0.32], 0, 0.36);
    hop(p, t, [G5.laugh + 0.05], 10, 0.3);
    const cheer = ease(t, G5.bounce, G5.bounce + 0.15);
    p.armL = lerp(p.armL, 2.6, cheer);
    p.armR = lerp(p.armR, -2.6, cheer);
    hop(p, t, [G5.bounce + 0.1], 14, 0.35);
    p.mood = t >= G5.laugh ? "happy" : "normal";
    return {
      rig: tidefin,
      pose: p,
      at: { x: at.x, y: at.y, size: CHAMP, flip: false },
    };
  };
  // The pup: at home, then trotting to the pad and bouncing on it.
  const pupX = (t: number) =>
    lerp(pupHome.x, pupPad.x, ease(t, G5.trot, G5.bounce));
  const pupY = (t: number) =>
    lerp(pupHome.y, pupPad.y, ease(t, G5.trot, G5.bounce));
  const pupHop = (t: number) =>
    90 * arc(t, G5.land + 0.04, 0.42) + 300 * arc(t, G5.bounce + 0.05, 0.85);
  const cue = (t: number): PetCue => {
    if (t < G5.sniff)
      return { speed: 0, flip: true, view: "front", trick: null, trickP: 0 };
    if (t < G5.land)
      return {
        speed: 0,
        flip: true,
        view: "side",
        trick: "sniff",
        trickP: (t - G5.sniff) / 2,
      };
    if (t < G5.turn)
      return {
        speed: 0,
        flip: true,
        view: "side",
        trick: "curl",
        trickP: (t - G5.land) / 1.6,
      };
    if (t < G5.trot)
      return {
        speed: 0,
        flip: false,
        view: "front",
        trick: "shake",
        trickP: (t - G5.shake) / 0.9,
      };
    if (t < G5.bounce)
      return { speed: 1.2, flip: false, view: "side", trick: null, trickP: 0 };
    return { speed: 0, flip: false, view: "front", trick: null, trickP: 0 };
  };
  const ring = (g: G, at: number) => {
    const k = (tNow - at) / 0.5;
    if (k <= 0 || k >= 1) return;
    g.strokeStyle = `rgba(255,255,255,${1 - k})`;
    g.lineWidth = 3 * VIEW.scale;
    g.beginPath();
    g.ellipse(
      pad.x,
      pad.y,
      (22 + k * 60) * VIEW.scale,
      (14 + k * 38) * VIEW.scale,
      0,
      0,
      7,
    );
    g.stroke();
  };
  let tNow = 0;
  // Without the store's lines (TikTok's cut) the joke goes on: they hop together,
  // twice, the pup on its pad and Tidefin beside it, and end on a cheer.
  const TOGETHER = [G5.end + 0.3, G5.end + 1.02];
  const cleanCue = (t: number): PetCue => {
    const from = G5.end + 0.3;
    if (t < from || t > from + 1.44) return cue(t);
    const p = ((t - from) / 0.72) % 1;
    return { speed: 0, flip: false, view: "front", trick: "cheer", trickP: p };
  };

  return {
    length: G5.end,
    frame(g: G, t: number, clean = false) {
      tNow = t;
      plaza.ground(g, VIEW);
      // The pad's glow, pulsing as in the Plaza.
      g.fillStyle = `rgba(159,208,255,${0.18 + Math.sin(t * 3 + PX) * 0.1})`;
      g.beginPath();
      g.ellipse(pad.x, pad.y, 46 * VIEW.scale, 29 * VIEW.scale, 0, 0, 7);
      g.fill();
      ring(g, G5.launch);
      ring(g, G5.bounce + 0.05);
      if (clean) for (const b of TOGETHER) ring(g, b + 0.05);
      const c = champ(t);
      if (clean) {
        hop(c.pose, t, TOGETHER, 15, 0.42);
        // Its arms wave as it cheers.
        const wave =
          0.3 * Math.sin((t - G5.end) * 15) * ease(t, G5.end, G5.end + 0.3);
        c.pose.armL += wave;
        c.pose.armR += wave;
      }
      const up = (pad.y - c.at.y) / rise;
      roundShadow(
        g,
        c.at.x,
        Math.max(c.at.y, pad.y),
        CHAMP * 0.27 * (1 - 0.5 * up),
        1 - 0.6 * up,
      );
      const px = pupX(t),
        py = pupY(t),
        h =
          pupHop(t) +
          (clean
            ? TOGETHER.reduce((a, b) => a + 120 * arc(t, b + 0.05, 0.5), 0)
            : 0);
      roundShadow(g, px, py + 2, PET * 0.3 * (1 - h / 600), 1 - h / 500);
      // Whoever stands lower on the screen is nearer, drawn last.
      const drawChamp = () => {
        drawFilmRig(g, c.rig, c.pose, c.at);
      };
      const drawPup = () =>
        pup.draw(g, t, clean ? cleanCue : cue, px, py, PET, { hop: h });
      if (py > c.at.y) {
        drawChamp();
        drawPup();
      } else {
        drawPup();
        drawChamp();
      }
    },
  };
}
