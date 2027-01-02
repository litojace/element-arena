/**
 * How each 2.0 champion's own arms do an act of the App Store pictures
 * (figures.ts, ACTS). Their arms hang from under the torso, so a turned arm
 * alone stays hidden behind it: a paw that goes up is the game's own raised
 * drawing (store-art/bent-arms.ts), and wings, fins, sleeves and tentacles
 * lift as far as the game lets them.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import {
  raisedArmsOf,
  redesignOf,
  type RedesignView,
} from "../../apps/client/src/champion-redesign/registry";
import type { Raise } from "../store-art/bent-arms";
import type { Pose } from "../store-art/pose";
import { groupSpan } from "../store-art/v8/perform";

/** A hanging arm lifted this far (degrees) or further is drawn raised. */
const RAISED_FROM = 45;
/** Raised, its paw is in sight between these: clear of the belly, and short of hiding behind the cheek. */
const IN_SIGHT = { least: 60, most: 108 };
/** A raised arm as long as the anatomy rule lets it be (CLAUDE.md, "Anatomy first"). */
const LENGTH = 1.1;
/** A wing, sleeve or long arm lifted further goes behind the head. */
const TURN_MOST = 75;
/** Mystowl's wings are one drawing with the body: how far each opens. */
const WING_MOST = 38;
/** Where its wing joins the body, in the art of the wing on our right. */
const WING_ROOT = { x: 116, y: 119 };

const SIDES = [
  { arm: "armL", side: "left", up: 1 },
  { arm: "armR", side: "right", up: -1 },
] as const;
const within = (least: number, most: number, v: number) =>
  Math.max(least, Math.min(most, v));
const turnOf = (spec: Pose[keyof Pose]) =>
  typeof spec === "number" ? spec : (spec?.r ?? 0);
const turned = (spec: Pose[keyof Pose], r: number) =>
  typeof spec === "object" ? { ...spec, r } : r;

/** Whether what a champion holds in that part stays there when the act moves it. */
export const staysHeld = (id: CharacterId, part: string, view: RedesignView) =>
  view !== "down" || !raisedArmsOf(id, view).some((arm) => arm === part);

/** The turn the game's rig gives that limb for the act's (degrees). */
function gameTurn(id: CharacterId, turn: number, up: 1 | -1, lateral: boolean) {
  const swing = redesignOf(id)?.limbSwing;
  if (!swing) return turn;
  const radians = swing((turn * Math.PI) / 180, {
    up,
    lateral,
    casting: false,
  });
  return within(-TURN_MOST, TURN_MOST, (radians * 180) / Math.PI);
}

/** Whether its front view's wings are drawn as one part with no arms (Mystowl). */
const hasCloak = (id: CharacterId) => id === "mystowl";
const MIRROR = '<g transform="translate(200 0) scale(-1 1)">';
/** Mystowl's drawing with each wing opened from its shoulder, in degrees. */
function openCloak(left: number, right: number) {
  return (svg: string) => {
    const span = groupSpan(svg, "fighter-wings");
    const art = svg.slice(span.start, span.end);
    const parts =
      /^(<g class="fighter-wings"[^>]*><g transform="matrix[^>]*>)([\s\S]*)<\/g><\/g><\/g>$/.exec(
        art,
      );
    const [near, far, more] = parts?.[2].split(MIRROR) ?? [];
    if (!parts || !near || !far || more !== undefined)
      throw new Error(
        "app store shots: Mystowl's wings are no longer one wing and its mirror image (plush/mystowl.ts changed?)",
      );
    const open = (wing: string, by: number) =>
      `<g transform="rotate(${-by} ${WING_ROOT.x} ${WING_ROOT.y})">${wing}</g>`;
    return (
      svg.slice(0, span.start) +
      `${parts[1]}${open(near, right)}${MIRROR}${open(far, left)}</g></g></g>` +
      svg.slice(span.end)
    );
  };
}

/** An act as this champion's body does it: for fig() (store-art/v7/kit.ts). */
export function inThisBody(
  id: CharacterId,
  act: Pose,
  view: RedesignView,
): {
  pose: Pose;
  arms?: Partial<Record<"left" | "right", Raise>>;
  tweaks: ((svg: string) => string)[];
} {
  const pose = { ...act };
  if (view !== "down") {
    for (const { arm } of SIDES)
      if (pose[arm] !== undefined)
        pose[arm] = turned(
          pose[arm],
          gameTurn(id, turnOf(pose[arm]), 1, view === "left"),
        );
    return { pose, tweaks: [] };
  }
  const arms: Partial<Record<"left" | "right", Raise>> = {};
  const lift = { left: 0, right: 0 };
  for (const { arm, side, up } of SIDES) {
    const spec = pose[arm];
    const out = turnOf(spec) * up;
    lift[side] = out;
    if (out >= RAISED_FROM && raisedArmsOf(id, view).includes(arm)) {
      arms[side] = {
        up: within(IN_SIGHT.least, IN_SIGHT.most, out),
        length: LENGTH,
      };
      // Drawn where it goes: only the body's own move is left to it.
      pose[arm] = turned(spec, 0);
    } else if (spec !== undefined)
      pose[arm] = turned(spec, gameTurn(id, out * up, up, false));
  }
  const open = (by: number) => within(0, WING_MOST, by * 0.4);
  return {
    pose,
    arms: arms.left || arms.right ? arms : undefined,
    // (A cloak nobody lifts stays as drawn: some skins sew it in one piece.)
    tweaks:
      hasCloak(id) && (lift.left || lift.right)
        ? [openCloak(open(lift.left), open(lift.right))]
        : [],
  };
}
