/**
 * Gag 2, the stage (story.ts G2): Glacelle dances the Plaza's own dance
 * (plaza-emote-moves.ts "💃"); her Mint Sproutling hovers beside her and
 * starts the same dance (the pets' own dance trick); she stops short and
 * turns to it, wide-eyed, grins and joins in; they finish together, the
 * Sproutling's leaves-up cheer and her arms up.
 */
import {
  EMOTE_MOVES,
  emotePose,
} from "../../../apps/client/src/plaza/plaza-emote-moves";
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
import { makePlaza, type View } from "./plaza";
import { G2 } from "./story";

const LED = { x0: 1130, y0: 150, x1: 1570, y1: 300 };
const VIEW: View = { x: 1350, y: 318, scale: 4.4 };
const FLOOR = 1440;
const CHAMP = 640;
const PET = 430;
/** The Sproutling hovers this high over the stage (film px). */
const HOVER = 120;

export async function makeGag2() {
  const [plaza, glacelle, glacelleSide, sprout] = await Promise.all([
    makePlaza(),
    filmRig("glacelle", "down", ["normal", "happy", "focus", "hurt"]),
    filmRig("glacelle", "left", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-sproutling-mint", 11),
  ]);
  const rig = await plaza.sprite("led-rig:1130:150:1570:300:340");
  const dance = EMOTE_MOVES["💃"];
  const gx = 400,
    sx = 760;

  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    // Dancing, then a stop short as she sees it, then dancing with it.
    const on =
      1 -
      ease(t, G2.notices, G2.notices + 0.15) +
      ease(t, G2.joins, G2.joins + 0.15);
    if (on > 0.01) Object.assign(p, emotePose(dance, t, 9), { mood: p.mood });
    const surprise = bump(t, G2.notices, G2.joins + 0.05);
    p.head += 0.16 * surprise;
    p.tilt += 0.05 * surprise;
    hop(p, t, [G2.notices + 0.05], 14, 0.3);
    // The finish: arms up with it.
    const up = ease(t, G2.finish, G2.finish + 0.15);
    p.armL = lerp(p.armL, 2.6, up);
    p.armR = lerp(p.armR, -2.6, up);
    hop(p, t, [G2.finish + 0.05], 20, 0.4);
    p.mood = t >= G2.joins ? "happy" : "normal";
    // She turns to see it (her profile, facing it), leaning in, then back.
    const looking = t >= G2.notices + 0.08 && t < G2.joins;
    if (looking) {
      p.tilt -= 0.12;
      p.head -= 0.1;
    }
    return {
      rig: looking ? glacelleSide : glacelle,
      pose: p,
      at: { x: gx, y: FLOOR, size: CHAMP, flip: looking },
    };
  };
  const cue = (t: number): PetCue => {
    const dancing = t >= G2.copies && t < G2.finish;
    return {
      speed: 0,
      flip: false,
      view: "front",
      trick: dancing ? "dance" : t >= G2.finish ? "cheer" : null,
      trickP: dancing ? (t - G2.copies) / 3 : (t - G2.finish) / 0.7,
      airborne: true,
      air: 1,
      flight: 0,
    };
  };

  return {
    length: G2.end,
    frame(g: G, t: number) {
      plaza.ground(g, VIEW);
      // The stage's screen behind: the rig, its glass slowly changing colour.
      const a = (wx: number, wy: number) => ({
        x: 540 + (wx - VIEW.x) * VIEW.scale,
        y: 960 + (wy - VIEW.y) * VIEW.scale,
      });
      const p0 = a(LED.x0, LED.y0),
        p1 = a(LED.x1, LED.y1);
      plaza.put(g, VIEW, rig, LED.x0, LED.y0);
      // A concert wall: violet to blue, light bars sweeping across, no words.
      const wall = g.createLinearGradient(0, p0.y, 0, p1.y);
      const hue = 265 + 25 * Math.sin(t * 0.8);
      wall.addColorStop(0, `hsl(${hue} 70% 46%)`);
      wall.addColorStop(1, `hsl(${hue + 30} 75% 30%)`);
      g.fillStyle = wall;
      g.fillRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
      g.save();
      g.beginPath();
      g.rect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
      g.clip();
      for (let i = 0; i < 4; i++) {
        const x = p0.x + ((t * 260 + i * 330) % (p1.x - p0.x + 400)) - 200;
        const bar = g.createLinearGradient(x - 90, 0, x + 90, 0);
        bar.addColorStop(0, "rgba(255,200,255,0)");
        bar.addColorStop(0.5, "rgba(255,220,255,0.35)");
        bar.addColorStop(1, "rgba(255,200,255,0)");
        g.fillStyle = bar;
        g.fillRect(x - 90, p0.y, 180, p1.y - p0.y);
      }
      g.restore();
      const c = champ(t);
      const bob = 10 * Math.sin(t * 3.2);
      friendShadow(g, { at: c.at, pose: c.pose } as never);
      roundShadow(g, sx, FLOOR + 2, PET * 0.26, 0.45);
      drawFilmRig(g, c.rig, c.pose, c.at);
      sprout.draw(g, t, cue, sx, FLOOR - HOVER - bob, PET);
    },
  };
}
