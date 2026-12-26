/**
 * The pets Reel (docs/instagram.md, "Reels first"): tiny stories of what
 * the game's pets really do (docs/pets.md), each a gag read without sound:
 * a cause, a surprise, the champion's reaction, a payoff. Gag 1 at the
 * fountain (story.ts G1).
 */
import { gaitPose } from "../../../apps/client/src/plaza/plaza-gait";
import { hubIconImage } from "../../../apps/client/src/hub-art/icons";
import {
  bump,
  canvas,
  clamp01,
  ease,
  ellipse,
  glow,
  H,
  lerp,
  W,
  type G,
} from "../christmas-reel/kit";
import { hop } from "../christmas-reel/cast";
import {
  drawFilmRig,
  filmPose,
  filmRig,
  type FilmPose,
} from "../christmas-reel/rig";
import { friendShadow, roundShadow } from "../christmas-reel/shadows";
import { BALL, makePet, type PetCue } from "./pet";
import { makePlaza, type View } from "./plaza";
import { G1 } from "./story";

const VIEW: View = { x: 1350, y: 1000, scale: 4.4 };
/** Where they walk: the paving in front of the fountain (film px). */
const FLOOR = 1500;
const CHAMP = 640;
const PET = 360;
/** Coilemur's run: in from the right, braking to a stop here. */
const RUN = { from: 705, to: 400 };

export async function makeGag1() {
  const [plaza, side, front, pup] = await Promise.all([
    makePlaza(),
    filmRig("coilemur", "left", ["normal", "happy", "focus", "hurt"]),
    filmRig("coilemur", "down", ["normal", "happy", "focus", "hurt"]),
    makePet("pet-quillpup-cocoa", 7),
  ]);
  const heart = hubIconImage("heart");

  /** Coilemur's x: a run that brakes hard into a stop. */
  const champX = (t: number) => {
    if (t >= G1.stop) return RUN.to;
    const speed0 = (RUN.from - RUN.to) / (G1.brake + (G1.stop - G1.brake) / 2);
    if (t < G1.brake) return RUN.from - speed0 * t;
    const s = t - G1.brake,
      d = G1.stop - G1.brake;
    return RUN.from - speed0 * G1.brake - speed0 * (s - (s * s) / (2 * d));
  };
  const coilemur = (t: number) => {
    const turned = t >= G1.turn;
    const p: FilmPose = filmPose();
    const walk = 1 - ease(t, G1.brake - 0.05, G1.stop);
    gaitPose(
      { time: t, phase: 0.3, walk, ground: 1, view: "left", id: "coilemur" },
      p,
    );
    // The brake: it leans back, its tail flung forward.
    const brake = bump(t, G1.brake - 0.05, G1.stop + 0.2);
    p.tilt += 0.16 * brake;
    p.tail += 0.7 * brake;
    // The bonk behind it: a jump, eyes wide.
    hop(p, t, [G1.jump], 26, 0.36);
    // Turned round to the ball, leaning in to see.
    const lean =
      ease(t, G1.turn + 0.1, G1.turn + 0.45) *
      (1 - ease(t, G1.laugh, G1.laugh + 0.3));
    p.tilt -= 0.14 * lean;
    p.head -= 0.12 * lean;
    p.x += 10 * lean;
    // Watching the ball rock: a head tilt one way then the other, the tail's
    // tip twitching.
    const watch =
      ease(t, G1.rolled + 0.5, G1.rolled + 0.7) *
      (1 - ease(t, G1.shake, G1.shake + 0.2));
    p.head += 0.1 * Math.sin((t - G1.rolled) * 5) * watch;
    p.tail += 0.18 * Math.sin((t - G1.rolled) * 9) * watch;
    // The laugh.
    const laugh = ease(t, G1.laugh, G1.laugh + 0.15);
    p.sy *= 1 + 0.02 * Math.sin(t * 30) * laugh;
    p.mood = t >= G1.laugh ? "happy" : "normal";
    return {
      rig: side,
      pose: p,
      at: { x: champX(t), y: FLOOR, size: CHAMP, flip: turned },
    };
  };
  /** The Quillpup's x: on its heels, can't stop, bonk, bounce back a step
   * with a small hop, then rolls away along the floor and back. */
  const ROLL = 125;
  const pupX = (t: number) => {
    const lead = champX(Math.min(t, G1.brake)) + 245;
    if (t < G1.brake) return lead;
    if (t < G1.bonk)
      return lerp(
        champX(G1.brake) + 245,
        RUN.to + 190,
        (t - G1.brake) / (G1.bonk - G1.brake),
      );
    const back = RUN.to + 190 + 60 * ease(t, G1.bonk, G1.ball + 0.1);
    return (
      back +
      ROLL * ease(t, G1.ball + 0.12, G1.rolled) -
      ROLL * ease(t, G1.rolled + 0.05, G1.rolled + 0.6)
    );
  };
  /** Its turn: the roll's own (the distance over its radius), then rocking. */
  const pupRot = (t: number) => {
    if (t < G1.ball) return 0;
    const r = (BALL * PET) / 100;
    const roll = (pupX(t) - pupX(G1.ball + 0.1)) / r;
    const rest = G1.rolled + 0.6;
    const rock =
      t > rest
        ? 0.22 * Math.exp(-(t - rest) * 1.6) * Math.sin((t - rest) * 7.5)
        : 0;
    return Math.max(0, roll) + rock;
  };
  /** The small hop off the bonk: ~15% of its height. */
  const pupHop = (t: number) =>
    Math.max(0, Math.sin(clamp01((t - G1.bonk) / 0.25) * Math.PI)) * PET * 0.13;
  /** The pop into the ball: a squash, springing back. */
  const pupSquash = (t: number) => {
    const s = t - G1.ball;
    if (s < 0 || s > 0.5) return { sx: 1, sy: 1 };
    const k = Math.exp(-s * 9) * Math.cos(s * 26);
    return { sx: 1 + 0.25 * k, sy: 1 - 0.25 * k };
  };
  const pupCue = (t: number): PetCue => {
    const running = t < G1.bonk;
    const curlEnd = G1.shake;
    return {
      speed: running ? 2.6 : 0,
      flip: false,
      view: running ? "side" : "front",
      trick:
        t >= G1.ball && t < curlEnd
          ? "curl"
          : t >= curlEnd && t < curlEnd + 0.9
            ? "shake"
            : t >= curlEnd + 0.9
              ? "giggle"
              : null,
      trickP:
        t < curlEnd
          ? (t - G1.ball) / (curlEnd - G1.ball)
          : t < curlEnd + 0.9
            ? (t - curlEnd) / 0.9
            : (t - curlEnd - 0.9) / 1,
    };
  };
  /** The camera: pushes in gently from the bonk, onto the ball. */
  const look = (g: G, t: number) => {
    const k = ease(t, G1.bonk, G1.bonk + 0.6);
    const z = 1 + 0.25 * k;
    // The view's bottom never passes the ground's picture: feet at ~70%.
    const fx = lerp(W / 2, 535, k),
      fy = lerp(H / 2, H - H / 2 / z, k);
    g.setTransform(z, 0, 0, z, W / 2 - fx * z, H / 2 - fy * z);
  };

  function frame(g: G, t: number) {
    look(g, t);
    plaza.ground(g, VIEW);
    plaza.fountain(g, VIEW, t);
    const c = coilemur(t);
    const px = pupX(t);
    // Skid dust from its feet as it brakes.
    const skid = t - G1.brake;
    if (skid > 0 && skid < 0.7)
      for (let i = 0; i < 6; i++) {
        const a = clamp01(skid / 0.6);
        const r = 14 + 26 * a + 6 * i;
        ellipse(
          g,
          champX(Math.min(t, G1.stop)) + 30 + i * 22 * (0.5 + a),
          FLOOR - 10 - 12 * a * (i % 3),
          r,
          r * 0.7,
          `rgba(196,176,140,${0.6 * (1 - a) * clamp01(skid / 0.05)})`,
        );
      }
    roundShadow(g, px, FLOOR + 2, PET * 0.34);
    friendShadow(g, { at: c.at, pose: c.pose } as never);
    drawFilmRig(g, c.rig, c.pose, c.at);
    const sq = pupSquash(t);
    pup.draw(g, t, pupCue, px, FLOOR, PET, {
      rot: pupRot(t),
      hop: pupHop(t),
      ...sq,
    });
    // The bonk: a soft flash and three little stars, fading in and out.
    const b = bump(t, G1.bonk - 0.03, G1.bonk + 0.3);
    if (b > 0) {
      const bx = RUN.to + 150,
        by = FLOOR - 150;
      glow(g, bx, by, 60, "255,250,220", 0.7 * b);
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 0.8;
        const d = 40 + 40 * clamp01((t - G1.bonk) / 0.3);
        star(g, bx + Math.cos(a) * d, by + Math.sin(a) * d, 12, b);
      }
    }
    // The laugh: a heart rises (the Plaza's own heart).
    const h = (t - G1.laugh) / 0.8;
    if (heart && h > 0 && h < 1) {
      g.globalAlpha = Math.min(1, h * 5) * (1 - h * 0.6);
      // Between them, just over the Quillpup's head, clear of every face.
      const hx = px - 30,
        hy = FLOOR - PET * 0.95 - 240 * h;
      g.drawImage(heart, hx - 55, hy - 55, 110, 110);
      g.globalAlpha = 1;
    }
  }
  return { length: G1.end, frame };
}

/** A little gold star, `a` its alpha (the bonk's; gag 2's dizzy stars). */
export function star(g: G, x: number, y: number, r: number, a: number) {
  g.save();
  g.globalAlpha = a;
  g.fillStyle = "#ffe27a";
  g.strokeStyle = "#5a3a1a";
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const q = (i * Math.PI) / 5 - Math.PI / 2,
      rr = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr);
  }
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
