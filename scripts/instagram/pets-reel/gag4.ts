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

const VIEW: View = { x: 1000, y: 440, scale: 4.5 };
const CHAMP = 740;
const PET = 380;
/** The top of her head between the ears, from her feet (film px, share of CHAMP). */
const HEAD_DX = 0;
const HEAD_UP = 0.632;

export async function makeGag4() {
  const [plaza, pyranda, pyrandaSide, sprout] = await Promise.all([
    makePlaza(),
    filmRig("pyranda", "down", ["normal", "happy", "focus", "hurt"]),
    filmRig("pyranda", "left", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-sproutling-sakura", 17),
  ]);
  const arch = await plaza.sprite("flower-arch:80:150:true");
  const feet = toFilm(VIEW, PLAZA_PHOTO.x - 10, PLAZA_PHOTO.y + 14);
  // The Sproutling hides right behind her, then at the flash pops up and
  // lands sitting on her head, between her ears (LEAD, 26 Dec).
  const hideX = feet.x + 12,
    hideY = feet.y - 170;
  const HEAD = { dx: HEAD_DX, dy: -HEAD_UP * CHAMP };
  const LAND = G4.flash + 0.35;

  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    // Her pose for the picture, before the flash: a hand up, a hip out.
    const posing = 1 - ease(t, G4.flash - 0.05, G4.flash + 0.1);
    p.armR = lerp(p.armR, -2.4, posing);
    p.tilt += 0.06 * posing;
    // It lands on her: a little dip, then her hop of surprise.
    hop(p, t, [LAND - 0.02], 0, 0.3);
    hop(p, t, [G4.turns + 0.02], 12, 0.3);
    // Laughing, then both arms up for the second picture, eyes open.
    const up = ease(t, G4.pose, G4.pose + 0.15);
    p.armL = lerp(p.armL, 2.5, up);
    p.armR = lerp(p.armR, -2.5, up);
    hop(p, t, [G4.laugh + 0.02], 10, 0.32);
    p.mood = t >= G4.laugh && t < G4.pose ? "happy" : "normal";
    return {
      rig: pyranda,
      pose: p,
      at: { x: feet.x, y: feet.y, size: CHAMP, flip: false },
    };
  };
  void pyrandaSide;
  const cue = (t: number): PetCue => {
    const base = { speed: 0, flip: true, view: "front" as const, flight: 0 };
    if (t < G4.flash - 0.1)
      return { ...base, trick: null, trickP: 0, airborne: true, air: 1 };
    if (t < LAND)
      return {
        ...base,
        trick: "cheer",
        trickP: (t - G4.flash + 0.1) / 0.7,
        airborne: true,
        air: 1,
      };
    if (t >= G4.giggle && t < G4.pose)
      return { ...base, trick: "giggle", trickP: (t - G4.giggle) / 1 };
    if (t >= G4.pose)
      return { ...base, trick: "cheer", trickP: (t - G4.pose) / 0.7 };
    return { ...base, trick: null, trickP: 0 };
  };
  /** Where the Sproutling is: low behind her, then an arc up onto her head,
   *  where it rides her hops. */
  const sproutAt = (t: number, c: ReturnType<typeof champ>) => {
    const k = Math.max(
      0,
      Math.min(1, (t - (G4.flash - 0.1)) / (LAND - G4.flash + 0.1)),
    );
    const headX = feet.x + HEAD.dx,
      headY = feet.y + HEAD.dy + c.pose.y * (CHAMP / 100);
    const x = lerp(hideX, headX, ease(k, 0, 1)),
      y = lerp(hideY, headY, k) - 330 * 4 * k * (1 - k);
    // A squash as it lands, springing back.
    const sq =
      t > LAND ? Math.exp(-(t - LAND) * 9) * Math.cos((t - LAND) * 22) : 0;
    return { x, y, k, sx: 1 + 0.12 * sq, sy: 1 - 0.14 * sq };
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
      // (The cherry tree north-west of the arch, 905, 210, and its painted
      // shadow stand just above the picture.)
      plaza.put(g, VIEW, arch, PLAZA_PHOTO.x, PLAZA_PHOTO.y);
      const c = champ(t);
      const s = sproutAt(t, c);
      friendShadow(g, { at: c.at, pose: c.pose } as never);
      // Behind her while it hides, on her head once it is up.
      const draw = () =>
        sprout.draw(g, t, cue, s.x, s.y, PET, { sx: s.sx, sy: s.sy });
      if (s.k < 0.3) draw();
      drawFilmRig(g, c.rig, c.pose, c.at);
      if (s.k >= 0.3) draw();
      camera(g);
      flash(g, G4.flash);
      flash(g, G4.flash2);
    },
  };
}
