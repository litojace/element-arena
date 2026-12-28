/**
 * Gag 2, the stage (story.ts G2, LEAD 26 Dec): Glacelle strikes one pose and
 * holds it; her Mint Sproutling, a body's width away, copies it a beat
 * later (the pets' own cheer, held); she spins; it spins too (the pets' own
 * spin), far too fast, wobbles dizzy and topples to the boards; she turns to
 * it, leans in and laughs; it bobs back up and they finish together, her
 * arms up and its leaves up.
 */
import { ease, lerp, type G } from "../christmas-reel/kit";
import { hop } from "../christmas-reel/cast";
import {
  drawFilmRig,
  filmPose,
  filmRig,
  type FilmPose,
} from "../christmas-reel/rig";
import { friendShadow, roundShadow } from "./shadows";
import { makePet, type PetCue } from "./pet";
import { PET_FLIGHT } from "../../../apps/client/src/pets/pet-gait";
import { star } from "./gag1";
import { makePlaza, type View } from "./plaza";
import { G2 } from "./story";

const LED = { x0: 1130, y0: 150, x1: 1570, y1: 300 };
export const VIEW: View = { x: 1350, y: 379, scale: 5.7 };
/** The stage's boards under their feet (world y 430). */
const FLOOR = 960 + (430 - 379) * 5.7;
const CHAMP = 830;
const PET = 560;
/** The Sproutling hovers as in the game: PET_FLIGHT.hoverHeight (6 px)
 *  with its 2 px bob (pets/pet-gait.ts), at this view's scale. */
const HOVER = PET_FLIGHT.hoverHeight * 5.7;
const BOB = PET_FLIGHT.hover * 5.7;

export async function makeGag2() {
  const [plaza, front, side, back, sprout] = await Promise.all([
    makePlaza(),
    filmRig("glacelle", "down", ["normal", "happy", "focus", "hurt"]),
    filmRig("glacelle", "left", ["normal", "happy", "focus", "hurt"]),
    filmRig("glacelle", "up", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-sproutling-mint", 11),
  ]);
  const rig = await plaza.sprite("led-rig:1130:150:1570:300:340");
  const gx = 290,
    sx = 830;

  const champ = (t: number) => {
    const p: FilmPose = filmPose();
    // The pose: one arm up, a hip out, held.
    const pose =
      ease(t, G2.pose, G2.pose + 0.12) * (1 - ease(t, G2.spin - 0.05, G2.spin));
    p.armR = lerp(p.armR, -2.7, pose);
    p.armL = lerp(p.armL, 0.6, pose);
    p.tilt += 0.3 * pose;
    p.head += 0.12 * pose;
    hop(p, t, [G2.pose - 0.02], 8, 0.25);
    // The spin: front, side, back, side, front, with a little hop.
    let rigNow = front,
      flip = false;
    const u = (t - G2.spin) / 0.5;
    if (u > 0 && u < 1) {
      const q = Math.floor(u * 4);
      rigNow = [side, back, side, front][q];
      flip = q === 2;
    }
    hop(p, t, [G2.spin], 14, 0.5);
    // She turns to it (her profile, facing it), leans in and laughs.
    const looking = t >= G2.lean && t < G2.finish;
    if (looking) {
      rigNow = side;
      flip = true;
      p.tilt -= 0.14 * ease(t, G2.lean, G2.lean + 0.15);
      p.head -= 0.1;
    }
    hop(p, t, [G2.laugh + 0.05, G2.laugh + 0.3], 6, 0.2);
    // The finish: both arms up.
    const up = ease(t, G2.finish, G2.finish + 0.12);
    p.armL = lerp(p.armL, 2.6, up);
    p.armR = lerp(p.armR, -2.6, up);
    hop(p, t, [G2.finish + 0.03], 18, 0.38);
    p.mood = t >= G2.laugh ? "happy" : t >= G2.dizzy ? "normal" : "happy";
    return { rig: rigNow, pose: p, at: { x: gx, y: FLOOR, size: CHAMP, flip } };
  };
  const cue = (t: number): PetCue => {
    const base = {
      speed: 0,
      flip: false,
      view: "front" as const,
      airborne: true,
      air: 1,
      flight: 0,
    };
    // Copies her pose: the cheer, held at its height.
    if (t >= G2.copy && t < G2.petSpin)
      return {
        ...base,
        trick: "cheer",
        trickP: Math.min(0.45, (t - G2.copy) / 0.7),
      };
    // Spins far too fast: the spin, two and a half times over.
    if (t >= G2.petSpin && t < G2.dizzy)
      return { ...base, trick: "spin", trickP: ((t - G2.petSpin) * 3.6) % 1 };
    if (t >= G2.finish)
      return { ...base, trick: "cheer", trickP: (t - G2.finish) / 0.7 };
    return { ...base, trick: null, trickP: 0 };
  };
  /** Its place: hovering, wobbling dizzy, toppled on the boards, back up. */
  const sproutAt = (t: number) => {
    const bob = BOB * Math.sin(t * 3.2);
    const down =
      ease(t, G2.topple, G2.topple + 0.16) * (1 - ease(t, G2.up, G2.up + 0.2));
    const wob =
      Math.max(0, Math.min(1, (t - G2.dizzy) / 0.2)) *
      (1 - ease(t, G2.topple, G2.topple + 0.1));
    // Its copy of her pose: the same lean, held.
    const copy =
      ease(t, G2.copy, G2.copy + 0.15) *
      (1 - ease(t, G2.petSpin - 0.05, G2.petSpin));
    const rot =
      0.3 * copy + wob * 0.22 * Math.sin((t - G2.dizzy) * 17) - 1.35 * down;
    // A little bounce as it lands on its side.
    const bounce =
      26 *
      Math.max(0, Math.sin(((t - G2.topple - 0.16) / 0.22) * Math.PI)) *
      (t > G2.topple + 0.16 && t < G2.topple + 0.38 ? 1 : 0);
    const hover = (HOVER + bob) * (1 - down);
    return {
      // It topples towards her, its leaf clear of the frame's edge.
      x: sx + 18 * wob * Math.sin((t - G2.dizzy) * 8.5) - 30 * down,
      y: FLOOR - hover - bounce,
      rot,
      down,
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
      const sp = sproutAt(t);
      friendShadow(g, { at: c.at, pose: c.pose } as never);
      roundShadow(
        g,
        sp.x,
        FLOOR + 2,
        PET * (0.24 + 0.08 * sp.down),
        0.8 + 0.2 * sp.down,
      );
      drawFilmRig(g, c.rig, c.pose, c.at);
      sprout.draw(g, t, cue, sp.x, sp.y, PET, { rot: sp.rot });
      // Dizzy: three little stars circling over it, fading in and out.
      const dz =
        ease(t, G2.dizzy, G2.dizzy + 0.15) *
        (1 - ease(t, G2.lean + 0.2, G2.lean + 0.45));
      if (dz > 0) {
        for (let i = 0; i < 3; i++) {
          const a = t * 7 + (i * Math.PI * 2) / 3;
          const x = sp.x + Math.cos(a) * 95 + 30 * sp.down,
            y = sp.y - PET * 0.62 * (1 - 0.55 * sp.down) + Math.sin(a) * 24;
          star(g, x, y, 22, dz);
        }
      }
    },
  };
}
