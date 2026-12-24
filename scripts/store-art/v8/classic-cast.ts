/**
 * The cast of v8: the champions as version 1 drew them, their arms turned
 * round the shoulder. Points are in the art's own units: a mouth is at about
 * (100, 113). Each arm is drawn over the head, so a raised paw shows.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { GOLD, PAPER } from "../v7/kit";
import { castShadows } from "./shadows";
import type { Cast, Singer, Spot } from "./cast";
import { both, inPaw, raised, reach, singing } from "./perform";
import { handMic, micStand } from "./props";

/** Tidefin leans in: a microphone up beside its mouth, its other paw waving. */
function tidefin(spot: Spot): Singer {
  const mic = reach("tidefin", "armR", "down", { x: 112, y: 122 });
  const wave = reach("tidefin", "armL", "down", { x: 54, y: 116 });
  return {
    id: "tidefin",
    z: 6,
    fig: {
      ...spot,
      mood: "normal",
      pose: {
        armL: raised("armL", wave.turn),
        armR: mic.turn,
        head: 7,
        legL: 10,
        legR: -10,
      },
      rot: 6,
      tweak: both(
        singing("tidefin", "aah"),
        inPaw("armL", ""),
        inPaw("armR", handMic(mic.paw.x, mic.paw.y + 2, 104, 119, 27)),
      ),
    },
  };
}

/** Voltkit throws its head back: a microphone at its mouth, a fist in the air. */
function voltkit(spot: Spot): Singer {
  const mic = reach("voltkit", "armL", "down", { x: 88, y: 122 });
  const fist = reach("voltkit", "armR", "down", { x: 148, y: 108 });
  return {
    id: "voltkit",
    z: 6,
    fig: {
      ...spot,
      mood: "happy",
      pose: { armL: mic.turn, armR: raised("armR", fist.turn), head: 9 },
      rot: -5,
      tweak: both(
        singing("voltkit", "belt"),
        inPaw("armR", ""),
        inPaw("armL", handMic(mic.paw.x, mic.paw.y + 2, 96, 120, 27)),
      ),
    },
  };
}

/**
 * Cindrake, the rock singer: the stand tipped over towards it, one paw
 * gripping it, the other punching the air. The stand runs from the floor
 * through that paw to just under its mouth.
 */
function cindrake(spot: Spot): Singer {
  const grip = reach("cindrake", "armL", "down", { x: 76, y: 146 });
  const fist = reach("cindrake", "armR", "down", { x: 150, y: 110 });
  const tip = { x: 94, y: 124 };
  const slope = (grip.paw.x - tip.x) / (grip.paw.y - tip.y);
  const foot = { x: tip.x + slope * (178 - tip.y), y: 178 };
  const length = Math.hypot(foot.x - tip.x, foot.y - tip.y);
  const lean = (Math.atan2(tip.x - foot.x, foot.y - tip.y) * 180) / Math.PI;
  return {
    id: "cindrake",
    z: 8,
    fig: {
      ...spot,
      mood: "happy",
      pose: {
        armL: grip.turn,
        armR: raised("armR", fist.turn),
        head: -9,
      },
      tweak: both(
        singing("cindrake", "belt"),
        inPaw("armR", ""),
        inPaw("armL", micStand(foot.x, foot.y, length / 1.2, lean)),
      ),
    },
  };
}

export const CLASSIC_CAST: Cast = {
  singers: ({ left, middle, right }) => [
    tidefin(left),
    voltkit(right),
    cindrake(middle),
  ],
  shadows: { throw: castShadows, color: "#000" },
  plug: { x: 168, y: 92 },
  zaps: [
    [0.04, -0.13, 0.045, 15],
    [0.14, -0.02, 0.034, 40],
  ],
  notes: [
    [-0.5, 0.92, 0.05, GOLD, -12],
    [0.5, 0.98, 0.06, PAPER, 10],
    [-0.36, 1.1, 0.04, PAPER, 8],
    [0.45, 0.52, 0.04, GOLD, -8],
    [-0.78, 1.0, 0.045, GOLD, 12],
    [0.86, 1.06, 0.04, PAPER, -10],
    [-0.2, 1.3, 0.035, GOLD, -6],
    [1.1, 0.9, 0.035, GOLD, 8],
    [-1.12, 0.84, 0.035, PAPER, -8],
  ],
  soles: () => 0.05,
  stickArm(id: CharacterId, side, skin) {
    const arm = side < 0 ? "armL" : "armR";
    const to = { x: 100 + side * 46, y: 108 };
    const { turn, paw } = reach(id, arm, "up", to, skin);
    return { pose: { [arm]: turn }, paw };
  },
};
