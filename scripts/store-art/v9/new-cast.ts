/**
 * The cast of v9: the 2.0 champions. Their arms are bent, not turned
 * (bent-arms.ts): spines are drawn as on the viewer's right, in the units the
 * champions' own poses are (champion-redesign/plush/arm-poses.ts); points are
 * in the finished picture's.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import {
  CREATURE_VIEWBOX,
  groundEllipse,
} from "../../../apps/client/src/creature-design";
import { armLayer, canRaise, pawOf, type Bend, type Raise } from "../bent-arms";
import { EL, GOLD, INK, PAPER, mix } from "../v7/kit";
import type { Cast, Point, Singer, Spot } from "../v8/cast";
import { both, noGroundShadow, reach } from "../v8/perform";
import { gripping } from "./grip";
import { heldMicrophone, tippedStand } from "./microphone";
import { softShadows } from "./soft-shadows";
import { lipOf, singing } from "./song";

/** A microphone held up from the chest: the elbow out, the paw before the collar. */
const TO_THE_MOUTH: Bend = {
  spine: [
    [112, 119.6, 6.4],
    [124.5, 123, 7.4],
    [135.6, 132, 7],
    [135.6, 142, 6.8],
    [126, 146.6, 6.8],
    [118, 145.4, 7],
    [111.4, 143.6, 7],
  ],
  wrist: 0.7,
  over: 0.36,
};
/** A paw flung up, out past the cheek. */
const PUNCH: Raise = { up: 122, length: 1.45 };
/** A fan's paw with a glow stick. */
const CHEER: Raise = { up: 140, length: 1.35 };
/** Where a fan without paws holds its own. */
const STICK_AT = (side: number): Point => ({ x: 100 + side * 46, y: 108 });
/** Round the pole of a stand that is tipped towards the singer. */
const ROUND_THE_POLE: Bend = {
  spine: [
    [112, 119.6, 6.4],
    [125, 123, 7.4],
    [136, 131.5, 7],
    [137.4, 141, 6.8],
    [133, 148.4, 6.8],
    [127.5, 149.2, 7.1],
    [122, 149, 7.2],
  ],
  wrist: 0.64,
  over: 0.36,
};

/** Just under an open mouth, a little to one side: the song goes in, the mouth still shows. */
const under = (lip: Point, dx: number, dy: number): Point => ({
  x: lip.x + dx,
  y: lip.y + dy,
});

/** Tidefin sings with its eyes on us, its blade on its back. */
function tidefin(spot: Spot): Singer {
  const head = 6;
  const paw = pawOf("tidefin", TO_THE_MOUTH, "left");
  const ball = under(lipOf("tidefin", head), 1, 4.5);
  return {
    id: "tidefin",
    z: 6,
    fig: {
      ...spot,
      mood: "normal",
      pose: { head },
      arms: { left: TO_THE_MOUTH },
      rot: 3,
      tweak: both(
        noGroundShadow,
        singing("tidefin"),
        gripping("armL", heldMicrophone("mic-t", paw, ball), paw),
      ),
    },
  };
}

/** Voltkit throws its head back: a microphone at its mouth, a fist in the air. */
function voltkit(spot: Spot): Singer {
  const head = 9;
  const paw = pawOf("voltkit", TO_THE_MOUTH, "right");
  const ball = under(lipOf("voltkit", head), 2, 4);
  return {
    id: "voltkit",
    z: 6,
    fig: {
      ...spot,
      mood: "happy",
      pose: { head },
      // The fist is on the side away from its tail, which has the cable.
      arms: { left: PUNCH, right: TO_THE_MOUTH },
      rot: -3,
      tweak: both(
        noGroundShadow,
        singing("voltkit"),
        gripping("armR", heldMicrophone("mic-v", paw, ball), paw),
      ),
    },
  };
}

/**
 * Cindrake, the rock singer: the stand tipped over towards it, one paw round
 * its pole, the other punching the air. The pole runs from the floor through
 * that paw to just under its mouth.
 */
function cindrake(spot: Spot): Singer {
  const head = -9;
  const paw = pawOf("cindrake", ROUND_THE_POLE, "left");
  const ball = under(lipOf("cindrake", head), -5, 3.5);
  const slope = (paw.x - ball.x) / (paw.y - ball.y);
  const floor = 176;
  const foot = { x: ball.x + slope * (floor - ball.y), y: floor };
  return {
    id: "cindrake",
    z: 8,
    fig: {
      ...spot,
      mood: "happy",
      pose: { head },
      arms: { left: ROUND_THE_POLE, right: PUNCH },
      tweak: both(
        noGroundShadow,
        singing("cindrake"),
        gripping("armL", tippedStand("mic-c", foot, ball), paw),
      ),
    },
  };
}

const [, boxTop, , boxHeight] = CREATURE_VIEWBOX.split(" ").map(Number);
/** The line of the art's box fig() places a champion by. */
const PLACED_BY = boxTop + 0.97 * boxHeight;

/** The stage floor's violet (spotlight.ts), in the dark. */
const SHADE = mix(EL("shadow"), 18, INK);

export const NEW_CAST: Cast = {
  singers: ({ left, middle, right }) => [
    tidefin(left),
    voltkit(right),
    cindrake(middle),
  ],
  shadows: { throw: softShadows(SHADE), color: SHADE },
  // The brass cap under the glass bead on its tail.
  plug: { x: 154, y: 111 },
  zaps: [
    [0.1, -0.12, 0.045, 15],
    [0.13, -0.005, 0.034, 40],
  ],
  notes: [
    [-0.5, 0.92, 0.05, GOLD, -12],
    [0.5, 0.98, 0.06, PAPER, 10],
    [-0.36, 1.1, 0.04, PAPER, 8],
    [0.36, 0.62, 0.04, GOLD, -8],
    [-0.78, 1.0, 0.045, GOLD, 12],
    [0.86, 1.06, 0.04, PAPER, -10],
    [-0.2, 1.3, 0.035, GOLD, -6],
    [1.1, 0.9, 0.035, GOLD, 8],
    [-0.93, 0.95, 0.035, PAPER, -8],
  ],
  soles: (id: CharacterId) => (PLACED_BY - groundEllipse(id).cy) / boxHeight,
  stickArm(id, side, skin) {
    const arm = side < 0 ? "left" : "right";
    if (canRaise(id))
      return { arms: { [arm]: CHEER }, paw: pawOf(id, CHEER, arm) };
    // A wing, a fin or a sleeve goes up as it is drawn.
    const layer = armLayer(id, "up", arm);
    const { turn, paw } = reach(id, layer, "up", STICK_AT(side), skin);
    return { pose: { [layer]: turn }, paw };
  },
};
