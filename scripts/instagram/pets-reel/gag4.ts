/**
 * Gag 4, the Photo Spot (story.ts G4): Pyranda poses on the cobbled pad under
 * the Plaza's flower arch, its camera on its tripod in front (the Plaza's own,
 * drawn as plaza-scene.ts drawCamera draws it). At the flash her Sakura
 * Sproutling pops up beside her head with a cheer; she turns to it,
 * wide-eyed; it giggles; she laughs and they pose together for a second
 * flash. The flashes are soft discs of light that swell and fade, like the
 * Plaza's own (plaza-gifts.ts drawFlash), never a hard white frame.
 */
import {
  PLAZA_PHOTO,
  PLAZA_PHOTO_CAMERA,
} from "../../../packages/shared/src/plaza";
import { bump, ease, lerp, type G } from "../christmas-reel/kit";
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
import { G4 } from "./story";

const VIEW: View = { x: 1000, y: 395, scale: 4.2 };
const CHAMP = 680;
const PET = 410;

export async function makeGag4() {
  const [plaza, pyranda, pyrandaSide, sprout] = await Promise.all([
    makePlaza(),
    filmRig("pyranda", "down", ["normal", "happy", "focus", "hurt"]),
    filmRig("pyranda", "left", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-sproutling-sakura", 17),
  ]);
  const arch = await plaza.sprite("flower-arch:80:150:true");
  const feet = toFilm(VIEW, PLAZA_PHOTO.x - 10, PLAZA_PHOTO.y + 14);
  // The Sproutling hides right behind her, then pops up beside her head
  // (screen left) at the flash.
  const hideX = feet.x + 10,
    upX = feet.x - 290;

  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    // Her pose for the picture: a hand up, a hip out.
    const posing =
      1 - ease(t, G4.turns - 0.1, G4.turns) + ease(t, G4.pose, G4.pose + 0.15);
    p.armR = lerp(p.armR, -2.4, posing);
    p.tilt += 0.06 * posing;
    // She turns to it (her profile, facing it), a little hop of surprise.
    const looking = t >= G4.turns && t < G4.pose;
    hop(p, t, [G4.turns + 0.02], 14, 0.3);
    if (looking) p.head += 0.1 * bump(t, G4.turns, G4.laugh);
    // Laughing, then both arms up for the second picture.
    const up = ease(t, G4.pose, G4.pose + 0.15);
    p.armL = lerp(p.armL, 2.5, up);
    p.armR = lerp(p.armR, -2.5, up);
    hop(p, t, [G4.laugh + 0.02], 10, 0.32);
    p.mood = t >= G4.laugh ? "happy" : "normal";
    return {
      rig: looking ? pyrandaSide : pyranda,
      pose: p,
      at: { x: feet.x, y: feet.y, size: CHAMP, flip: false },
    };
  };
  const cue = (t: number): PetCue => {
    const cheer = t >= G4.flash - 0.05 && t < G4.giggle;
    const giggle = t >= G4.giggle && t < G4.pose;
    return {
      speed: 0,
      flip: true,
      view: "front",
      trick: cheer
        ? "cheer"
        : giggle
          ? "giggle"
          : t >= G4.pose
            ? "cheer"
            : null,
      trickP: cheer
        ? (t - G4.flash + 0.05) / 0.7
        : giggle
          ? (t - G4.giggle) / 1
          : (t - G4.pose) / 0.7,
      airborne: true,
      air: 1,
      flight: 0,
    };
  };
  /** Where the Sproutling floats: low behind her, then up beside her head. */
  const sproutAt = (t: number) => {
    const k = ease(t, G4.flash - 0.12, G4.flash + 0.1);
    const bob = 8 * Math.sin(t * 3.4);
    return {
      x: lerp(hideX, upX, k),
      y: lerp(feet.y - 150, feet.y - 500, k) - bob,
      k,
    };
  };
  const flash = (g: G, at: number) => {
    const k = (t0 - at) / 0.45;
    if (k <= -0.08 || k >= 1) return;
    // Ramps in over a few frames, then swells and fades.
    const a = k < 0 ? 1 + k / 0.08 : 1 - k;
    const c = toFilm(
      VIEW,
      PLAZA_PHOTO_CAMERA.x + 11,
      PLAZA_PHOTO_CAMERA.y - 70,
    );
    const r = 700 * (0.5 + 0.7 * Math.max(0, k));
    const gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
    gr.addColorStop(0, `rgba(255,250,235,${0.9 * a})`);
    gr.addColorStop(0.5, `rgba(255,250,235,${0.4 * a})`);
    gr.addColorStop(1, "rgba(255,250,235,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1080, 1920);
    // The whole picture lit for a moment.
    g.fillStyle = `rgba(255,250,240,${0.3 * a})`;
    g.fillRect(0, 0, 1080, 1920);
  };
  let t0 = 0;

  /** The Plaza's photo camera on its tripod, seen from behind (plaza-scene.ts drawCamera). */
  const camera = (g: G) => {
    const { x: cx, y: cy } = PLAZA_PHOTO_CAMERA;
    g.save();
    g.translate(540 - VIEW.x * VIEW.scale, 960 - VIEW.y * VIEW.scale);
    g.scale(VIEW.scale, VIEW.scale);
    g.fillStyle = "rgba(0,0,0,.18)";
    g.beginPath();
    g.ellipse(cx, cy + 1, 18, 5, 0, 0, 7);
    g.fill();
    g.strokeStyle = "#2c3348";
    g.lineWidth = 3;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx, cy - 46);
    g.lineTo(cx - 14, cy);
    g.moveTo(cx, cy - 46);
    g.lineTo(cx + 14, cy);
    g.moveTo(cx, cy - 46);
    g.lineTo(cx + 3, cy - 6);
    g.stroke();
    g.fillStyle = "#1f2536";
    g.beginPath();
    g.roundRect(cx + 4, cy - 76, 14, 12, 3);
    g.fill();
    g.fillStyle = "#2c3348";
    g.beginPath();
    g.roundRect(cx - 16, cy - 66, 32, 22, 5);
    g.fill();
    g.fillStyle = "#8fd0ff";
    g.beginPath();
    g.roundRect(cx - 11, cy - 62, 17, 13, 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.5)";
    g.fillRect(cx - 9, cy - 60, 6, 3);
    g.fillStyle = "#ef4f61";
    g.beginPath();
    g.arc(cx + 11, cy - 60, 2.5, 0, 7);
    g.fill();
    g.restore();
  };

  return {
    length: G4.end,
    frame(g: G, t: number) {
      t0 = t;
      plaza.ground(g, VIEW);
      // The cherry tree north-west of the arch (905, 210) stands out of the
      // picture; its painted shadow on the grass would be a shadow of
      // nothing, so plain grass from just east of it covers it.
      const a0 = toFilm(VIEW, 830, 150),
        a1 = toFilm(VIEW, 975, 245),
        dx = 150 * VIEW.scale;
      g.drawImage(
        g.canvas,
        a0.x + dx,
        a0.y,
        a1.x - a0.x,
        a1.y - a0.y,
        a0.x,
        a0.y,
        a1.x - a0.x,
        a1.y - a0.y,
      );
      plaza.put(g, VIEW, arch, PLAZA_PHOTO.x, PLAZA_PHOTO.y);
      const c = champ(t);
      const s = sproutAt(t);
      friendShadow(g, { at: c.at, pose: c.pose } as never);
      if (s.k > 0.5) roundShadow(g, s.x, feet.y + 4, PET * 0.24, 0.35);
      // Behind her while it hides, in front once it is up beside her.
      if (s.k < 0.5) sprout.draw(g, t, cue, s.x, s.y, PET);
      drawFilmRig(g, c.rig, c.pose, c.at);
      if (s.k >= 0.5) sprout.draw(g, t, cue, s.x, s.y, PET);
      camera(g);
      flash(g, G4.flash);
      flash(g, G4.flash2);
    },
  };
}
